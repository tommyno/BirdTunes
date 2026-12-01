// Loudness every clip aims for, the highest peak it may reach (so it never
// distorts) and the most it may be boosted (near-silent clips are mostly hiss)
const TARGET_LUFS = -16;
const MAX_PEAK_DB = -1;
const MAX_BOOST_DB = 60;

// Removes wind and rumble below the birds. Otherwise it uses up the room
// there is to boost a clip before it hits the peak limit.
const LOW_CUT_HZ = 120;
// Two filters with these Q values (in dB, as Web Audio expects) make one
// steeper filter without a bump at the cutoff (4th order Butterworth)
const LOW_CUT_Q_DB = [-5.33, 2.32];

// Loudness is measured in overlapping blocks. Blocks far below the rest are
// skipped, so pauses don't make a clip count as quieter than it sounds.
// The numbers are from the loudness standard (ITU-R BS.1770).
const BLOCK_SECONDS = 0.4;
const BLOCK_STEP_SECONDS = 0.1;
const LOUDNESS_OFFSET_DB = -0.691;
const ABSOLUTE_GATE_LUFS = -70;
const RELATIVE_GATE_DB = -10;

// The audio can peak between two samples, so peaks are also estimated at
// points in between, each from the samples closest to it
const PEAK_OVERSAMPLING = 4;
const PEAK_SAMPLES_PER_SIDE = 6;

// The factor is 20 for amplitudes and 10 for power, since power ∝ amplitude²
const dbToAmplitude = (db: number) => Math.pow(10, db / 20);
const amplitudeToDb = (amplitude: number) => 20 * Math.log10(amplitude);
const powerToLufs = (power: number) =>
  LOUDNESS_OFFSET_DB + 10 * Math.log10(power);

const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const getChannels = (buffer: AudioBuffer) =>
  Array.from({ length: buffer.numberOfChannels }, (_, channel) =>
    buffer.getChannelData(channel)
  );

// Used for both measuring and playback, so clips are measured as they sound
const createLowCut = (context: BaseAudioContext) =>
  LOW_CUT_Q_DB.map(
    (Q) =>
      new BiquadFilterNode(context, {
        type: "highpass",
        frequency: LOW_CUT_HZ,
        Q,
      })
  );

// Mimics how loud different frequencies sound to us (K-weighting, BS.1770)
const createLoudnessWeighting = (context: BaseAudioContext) => [
  new BiquadFilterNode(context, {
    type: "highshelf",
    frequency: 1682,
    gain: 4,
  }),
  new BiquadFilterNode(context, {
    type: "highpass",
    frequency: 38,
    Q: -6.02,
  }),
];

const connectInSeries = (nodes: AudioNode[]) => {
  nodes.reduce((previous, next) => previous.connect(next));
};

// Runs a whole clip through filters, without playing it
const renderFiltered = (
  buffer: AudioBuffer,
  createFilters: (context: BaseAudioContext) => AudioNode[]
) => {
  const context = new OfflineAudioContext(
    buffer.numberOfChannels,
    buffer.length,
    buffer.sampleRate
  );
  const source = new AudioBufferSourceNode(context, { buffer });

  connectInSeries([source, ...createFilters(context), context.destination]);
  source.start();

  return context.startRendering();
};

// One set of weights per in-between point. Each weight says how much a nearby
// sample counts (windowed sinc interpolation).
const createPeakWeights = () =>
  Array.from({ length: PEAK_OVERSAMPLING - 1 }, (_, step) => {
    const position = (step + 1) / PEAK_OVERSAMPLING;
    const weights = Array.from(
      { length: PEAK_SAMPLES_PER_SIDE * 2 },
      (_, index) => {
        const distance = index - (PEAK_SAMPLES_PER_SIDE - 1) - position;
        const sinc = Math.sin(Math.PI * distance) / (Math.PI * distance);
        const fade =
          0.5 + 0.5 * Math.cos((Math.PI * distance) / PEAK_SAMPLES_PER_SIDE);

        return sinc * fade;
      }
    );
    const total = weights.reduce((sum, weight) => sum + weight, 0);

    return weights.map((weight) => weight / total);
  });

const measurePeak = (buffer: AudioBuffer) => {
  const peakWeights = createPeakWeights();
  let peak = 0;

  for (const data of getChannels(buffer)) {
    for (let i = 0; i < data.length; i++) {
      peak = Math.max(peak, Math.abs(data[i]));

      for (const weights of peakWeights) {
        let value = 0;
        for (let j = 0; j < weights.length; j++) {
          value += (data[i - PEAK_SAMPLES_PER_SIDE + 1 + j] ?? 0) * weights[j];
        }
        peak = Math.max(peak, Math.abs(value));
      }
    }
  }

  return peak;
};

const measureBlockPowers = (buffer: AudioBuffer) => {
  const channels = getChannels(buffer);
  const step = Math.round(BLOCK_STEP_SECONDS * buffer.sampleRate);
  // Clips shorter than a block are measured as one short block
  const blockLength = Math.min(
    Math.round(BLOCK_SECONDS * buffer.sampleRate),
    buffer.length
  );
  const powers: number[] = [];

  for (let start = 0; start + blockLength <= buffer.length; start += step) {
    let sumOfSquares = 0;

    for (const data of channels) {
      for (let i = start; i < start + blockLength; i++) {
        sumOfSquares += data[i] * data[i];
      }
    }

    powers.push(sumOfSquares / blockLength);
  }

  return powers;
};

// Returns null when there is nothing loud enough to measure
const calculateLoudness = (blockPowers: number[]) => {
  const audible = blockPowers.filter(
    (power) => powerToLufs(power) > ABSOLUTE_GATE_LUFS
  );
  if (audible.length === 0) return null;

  const relativeGate = powerToLufs(average(audible)) + RELATIVE_GATE_DB;

  return powerToLufs(
    average(audible.filter((power) => powerToLufs(power) > relativeGate))
  );
};

type CalculateClipGainProps = {
  buffer: AudioBuffer;
};

// Calculates the one gain that is used for the entire clip. It can both boost
// and lower the clip.
export const calculateClipGain = async ({
  buffer,
}: CalculateClipGainProps): Promise<number> => {
  const filtered = await renderFiltered(buffer, createLowCut);
  const peak = measurePeak(filtered);
  if (peak === 0) return 1;

  const weighted = await renderFiltered(filtered, createLoudnessWeighting);

  // Start from the loudest the clip can be, then turn it down if that is
  // louder than the target. Measuring at that level also keeps the absolute
  // gate from skipping all of a very quiet clip.
  const maxGainDb = Math.min(MAX_PEAK_DB - amplitudeToDb(peak), MAX_BOOST_DB);
  const maxPowerGain = dbToAmplitude(maxGainDb) ** 2;
  const loudness = calculateLoudness(
    measureBlockPowers(weighted).map((power) => power * maxPowerGain)
  );
  if (loudness === null) return 1;

  return dbToAmplitude(maxGainDb + Math.min(0, TARGET_LUFS - loudness));
};

type AudioProcessor = {
  readonly context: AudioContext;
  setGain: (value: number) => void;
};

// Routes the audio element through the low-cut and a gain node. Call once per
// element: an element can only be connected to one audio context.
export const createAudioProcessor = (
  audioElement: HTMLAudioElement
): AudioProcessor => {
  const context = new AudioContext();
  const source = context.createMediaElementSource(audioElement);
  const gain = context.createGain();

  connectInSeries([
    source,
    ...createLowCut(context),
    gain,
    context.destination,
  ]);

  return {
    context,
    setGain: (value) => {
      gain.gain.value = value;
    },
  };
};

export const WAVEFORM_BAR_COUNT = 32;

type CalculateWaveformPeaksProps = {
  buffer: AudioBuffer;
};

// Splits the first channel into WAVEFORM_BAR_COUNT equal slices and returns the
// loudest sample of each slice, scaled so the loudest bar in the file is 1.
// Quiet recordings still get a visible shape because of the scaling.
export const calculateWaveformPeaks = ({
  buffer,
}: CalculateWaveformPeaksProps): number[] => {
  const data = buffer.getChannelData(0);
  const samplesPerBar = Math.max(
    1,
    Math.floor(data.length / WAVEFORM_BAR_COUNT)
  );
  const peaks: number[] = [];

  for (let bar = 0; bar < WAVEFORM_BAR_COUNT; bar++) {
    const sliceStart = bar * samplesPerBar;
    const sliceEnd = Math.min(sliceStart + samplesPerBar, data.length);
    let peak = 0;

    for (let i = sliceStart; i < sliceEnd; i++) {
      const amplitude = Math.abs(data[i]);
      if (amplitude > peak) {
        peak = amplitude;
      }
    }

    peaks.push(peak);
  }

  const loudestPeak = Math.max(...peaks, 1e-6);

  return peaks.map((peak) => peak / loudestPeak);
};
