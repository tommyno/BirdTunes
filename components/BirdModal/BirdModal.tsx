import useSWR from "swr";

import { API_BASE_URL } from "constants/birdweather";
import { Detection } from "types/api";
import { BirdModalData } from "types/birdModal";
import { useTranslation } from "hooks/useTranslation";
import { useModalAudioPlayer } from "hooks/useModalAudioPlayer";
import { getEncyclopediaUrl } from "utils/encyclopedia";
import { fetcher } from "utils/fetcher";
import { formatNumber } from "utils/number";
import { Modal } from "components/Modal";
import { Spinner } from "components/Spinner";
import { DetectionRow } from "components/DetectionRow";
import styles from "./BirdModal.module.scss";

type DetectionsResponse = {
  detections: Detection[];
};

type Props = {
  data: BirdModalData;
  isOpen: boolean;
  onClose: () => void;
};

export const BirdModal: React.FC<Props> = ({ data: bird, isOpen, onClose }) => {
  const { t, locale } = useTranslation();

  const encyclopediaUrl = getEncyclopediaUrl({
    commonName: bird.commonName,
    scientificName: bird.scientificName,
    lang: locale,
  });

  const shouldFetch = bird.id && bird.stationId && bird.lang;
  const detectionsUrl = shouldFetch
    ? `${API_BASE_URL}/stations/${bird.stationId}/detections?limit=5&speciesId=${bird.id}&locale=${bird.lang}&order=desc`
    : null;

  const {
    data: detectionsData,
    isLoading,
    error,
  } = useSWR<DetectionsResponse>(detectionsUrl, fetcher);

  const detections = detectionsData?.detections ?? null;

  const {
    currentDetection,
    isPlaying,
    isLoading: isAudioLoading,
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
  } = useModalAudioPlayer();

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.content}>
        <img
          src={bird.imageUrl}
          alt={bird.commonName}
          className={styles.image}
          loading="eager"
          width={400}
          height={400}
        />

        <div className={styles.details}>
          <h2 className={styles.title}>{bird.commonName}</h2>

          <div className={styles.facts}>
            <a
              href={encyclopediaUrl}
              target="_blank"
              rel="noreferrer"
              title={t("wikiTitle")}
              className={styles.scientificName}
            >
              {bird.scientificName}
            </a>

            <span>
              <strong>
                {formatNumber(bird.detections.total, bird.lang)}
              </strong>{" "}
              {t("detections")}
            </span>
          </div>

          <h3 className={styles.detectionsTitle}>
            {t("last")} {detections?.length} {t("detections")}
          </h3>

          {isLoading && <Spinner />}

          {error && <p className="color-red">{t("fetchError")}</p>}

          {detections?.map((detection) => {
            const isCurrent = currentDetection?.id === detection.id;

            return (
              <DetectionRow
                key={detection.id}
                detection={detection}
                locale={bird.lang}
                clip={clips[detection.id]}
                isCurrent={isCurrent}
                isPlaying={isCurrent && isPlaying}
                isLoading={isCurrent && isAudioLoading}
                currentTime={isCurrent ? currentTime : 0}
                onTogglePlay={() => playDetection(detection)}
                onSeek={seek}
              />
            );
          })}
        </div>

        <audio
          ref={audioRef}
          crossOrigin="anonymous"
          onPlay={handleAudioPlay}
          onPause={handleAudioPause}
          onEnded={handleAudioEnded}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onSeeked={handleAudioSeeked}
          onError={handleAudioError}
        />
      </div>
    </Modal>
  );
};
