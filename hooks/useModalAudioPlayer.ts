import { useState, useRef, useEffect } from "react";
import {
  calculateClipGain,
  calculateWaveformPeaks,
  createAudioProcessor,
} from "utils/audio";
import { Detection } from "types/api";
import { ClipInfo } from "types/audio";

// Playback position is rounded to this, so React skips re-renders that
// wouldn't change what the waveform shows
const CURRENT_TIME_PRECISION_SECONDS = 0.1;

type UseModalAudioPlayerReturn = {
  currentDetection: Detection | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  clips: Record<number, ClipInfo>;
  playDetection: (detection: Detection) => void;
  seek: (time: number) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  handleAudioPlay: () => void;
  handleAudioPause: () => void;
  handleAudioEnded: () => void;
  handleAudioLoadedMetadata: () => void;
  handleAudioSeeked: () => void;
  handleAudioError: () => void;
};

export const useModalAudioPlayer = (): UseModalAudioPlayerReturn => {
  const [currentDetection, setCurrentDetection] = useState<Detection | null>(
    null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [clips, setClips] = useState<Record<number, ClipInfo>>({});
  const audioRef = useRef<HTMLAudioElement>(null);
  const processorRef = useRef<ReturnType<typeof createAudioProcessor> | null>(
    null
  );
  const blobUrlRef = useRef<string | null>(null);
  const currentDetectionIdRef = useRef<number | null>(null);
  // Counts downloads started by taps. Read after awaits, so only the latest
  // one is played: a slow response for an earlier tap, also on the same row
  // (A, B, then A again), doesn't replace the clip the user tapped last.
  const latestRequestIdRef = useRef(0);

  const revokeBlobUrl = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  };

  // Follow the playback position every frame while playing, so the waveform
  // fills smoothly (the audio "timeupdate" event only fires ~4 times a second)
  useEffect(() => {
    if (!isPlaying) return;

    let animationFrame: number;

    const updateCurrentTime = () => {
      if (audioRef.current) {
        const steps = Math.round(
          audioRef.current.currentTime / CURRENT_TIME_PRECISION_SECONDS
        );
        setCurrentTime(steps * CURRENT_TIME_PRECISION_SECONDS);
      }
      animationFrame = requestAnimationFrame(updateCurrentTime);
    };

    updateCurrentTime();
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying]);

  // Back to no clip selected; the next tap on any row loads its file again
  const resetPlayback = () => {
    currentDetectionIdRef.current = null;
    latestRequestIdRef.current++;
    setCurrentDetection(null);
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    revokeBlobUrl();
  };

  // The modal unmounts when it closes. Stop playback and release the audio
  // context, since each open creates a new audio element and context.
  // The element is captured here because React clears audioRef before
  // this cleanup runs.
  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      audio?.pause();
      revokeBlobUrl();
      processorRef.current?.context.close();
      processorRef.current = null;
    };
  }, []);

  // play() rejects when a pause() interrupts it before playback starts, which
  // is expected when tapping play/pause quickly
  const startPlayback = async () => {
    try {
      await audioRef.current?.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("[audio] play() failed:", error);
    }
  };

  const resumeOrPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      return;
    }

    startPlayback();
  };

  const playDetection = async (detection: Detection) => {
    if (!audioRef.current || !detection.soundscape?.url) return;

    const audio = audioRef.current;
    const isSameDetection = currentDetection?.id === detection.id;

    // Still fetching this one, ignore repeated taps
    if (isSameDetection && isLoading) return;

    // Already loaded: toggle without fetching the file again
    if (isSameDetection) {
      resumeOrPause();
      return;
    }

    // Clean up previous playback
    audio.pause();
    audio.src = "";
    revokeBlobUrl();

    currentDetectionIdRef.current = detection.id;
    const requestId = ++latestRequestIdRef.current;
    setCurrentDetection(detection);
    setCurrentTime(0);
    setIsLoading(true);

    // Created on the first tap, so opening the modal without playing
    // anything doesn't start an audio context
    if (!processorRef.current) {
      processorRef.current = createAudioProcessor(audio);
    }
    const processor = processorRef.current;
    const isStillWanted = () => latestRequestIdRef.current === requestId;

    // Plays the downloaded file, so the audio element doesn't download it again
    const playFromBytes = (bytes: ArrayBuffer, type: string) => {
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type }));
      blobUrlRef.current = blobUrl;
      audio.src = blobUrl;
    };

    // Kept outside the try, so the fallback below can reuse the download
    let arrayBuffer: ArrayBuffer | null = null;
    let contentType = "";

    try {
      const response = await fetch(detection.soundscape.url);
      if (!response.ok) throw new Error(`Error: ${response.status}`);

      arrayBuffer = await response.arrayBuffer();
      contentType = response.headers.get("content-type") ?? "";

      // Decode the full file, to measure its loudness and draw the waveform.
      // slice(0) passes a copy, because decodeAudioData detaches the buffer
      // it gets and the original is still needed for the Blob below.
      const decoded = await processor.context.decodeAudioData(
        arrayBuffer.slice(0)
      );

      // Keep the waveform even if the user has moved on to another row
      const clipInfo: ClipInfo = {
        duration: decoded.duration,
        peaks: calculateWaveformPeaks({ buffer: decoded }),
      };
      setClips((previousClips) => ({
        ...previousClips,
        [detection.id]: clipInfo,
      }));
      if (!isStillWanted()) return;

      const gain = await calculateClipGain({ buffer: decoded });
      if (!isStillWanted()) return;

      processor.setGain(gain);

      playFromBytes(arrayBuffer, contentType);
    } catch {
      if (!isStillWanted()) return;

      // The clip couldn't be downloaded, decoded or measured. Play it at its
      // original volume. If it wasn't decoded, the duration is picked up in
      // handleAudioLoadedMetadata instead.
      processor.setGain(1);

      // Play the file we already downloaded. Only stream the url when the
      // download itself failed.
      if (arrayBuffer) {
        playFromBytes(arrayBuffer, contentType);
      } else {
        audio.src = detection.soundscape.url;
      }
    }

    setIsLoading(false);
    await startPlayback();
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = time;
    setCurrentTime(time);
  };

  const handleAudioPlay = () => {
    setIsPlaying(true);
  };

  const handleAudioPause = () => {
    setIsPlaying(false);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    // Return the row to its idle look. The audio itself needs no rewind:
    // play() on an ended element starts from the beginning.
    setCurrentTime(0);
  };

  // The browser may land slightly off the requested time (e.g. on a frame
  // boundary), so show where it actually ended up
  const handleAudioSeeked = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Only needed when the clip couldn't be decoded, so there is no decoded
  // buffer to read the duration from
  const handleAudioLoadedMetadata = () => {
    const audio = audioRef.current;
    const detectionId = currentDetectionIdRef.current;
    if (!audio || detectionId === null || !Number.isFinite(audio.duration)) {
      return;
    }

    // Functional update: this event can fire before the decoded clip info
    // from playDetection has been rendered, and that one has the waveform
    setClips((previousClips) =>
      previousClips[detectionId]
        ? previousClips
        : {
            ...previousClips,
            [detectionId]: { duration: audio.duration, peaks: null },
          }
    );
  };

  // The file can fail during playback (e.g. a dropped connection). Without a
  // reset, the next tap would try to resume the broken file instead of
  // loading it again.
  const handleAudioError = () => {
    // Clearing src between clips also fires "error"; that one is expected
    if (!audioRef.current?.getAttribute("src")) return;
    resetPlayback();
  };

  return {
    currentDetection,
    isPlaying,
    isLoading,
    currentTime,
    clips,
    playDetection,
    seek,
    audioRef,
    handleAudioPlay,
    handleAudioPause,
    handleAudioEnded,
    handleAudioLoadedMetadata,
    handleAudioSeeked,
    handleAudioError,
  };
};
