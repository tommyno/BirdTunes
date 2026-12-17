import { useId } from "react";
import useSWR from "swr";

import { API_BASE_URL } from "constants/birdweather";
import { Detection } from "types/api";
import { BirdModalData } from "types/birdModal";
import { useTranslation } from "hooks/useTranslation";
import { useModalAudioPlayer } from "hooks/useModalAudioPlayer";
import { getEncyclopediaUrl } from "utils/encyclopedia";
import { fetcher } from "utils/fetcher";
import { getFuglebilderUrl } from "utils/fuglebilder";
import { formatNumber } from "utils/number";
import { ExternalLink } from "components/ExternalLink";
import { Icon } from "components/Icon";
import { Modal } from "components/Modal";
import { Spinner } from "components/Spinner";
import { DetectionRow } from "components/DetectionRow";
import styles from "./BirdModal.module.scss";

type DetectionsResponse = {
  detections: Detection[];
};

type Props = {
  data: BirdModalData;
  onClose: () => void;
};

export const BirdModal: React.FC<Props> = ({ data: bird, onClose }) => {
  const { t, locale } = useTranslation();
  const titleId = useId();

  const encyclopediaUrl = getEncyclopediaUrl({
    commonName: bird.commonName,
    scientificName: bird.scientificName,
    lang: locale,
  });

  const detectionsUrl = `${API_BASE_URL}/stations/${bird.stationId}/detections?limit=5&speciesId=${bird.id}&locale=${locale}&order=desc`;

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
    <Modal labelledBy={titleId} onClose={onClose}>
      <div className={styles.content}>
        <div className={styles.imageWrap}>
          <img
            src={bird.imageUrl}
            alt={bird.commonName}
            className={styles.image}
            loading="eager"
            width={400}
            height={400}
          />

          {locale === "no" && (
            <ExternalLink
              href={getFuglebilderUrl(bird.commonName)}
              className={styles.photosLink}
              aria-label={t("morePhotos")}
              title={t("morePhotos")}
            >
              <Icon name="camera" className={styles.cornerIcon} />
            </ExternalLink>
          )}

          <div className={styles.observations}>
            <Icon name="sound" className={styles.cornerIcon} />
            {formatNumber(bird.detections.total, locale)} {t("detections")}
          </div>
        </div>

        <div className={styles.details}>
          <div className={styles.heading}>
            <h2 id={titleId} className={styles.title}>
              {bird.commonName}
            </h2>

            <ExternalLink
              href={encyclopediaUrl}
              title={t("wikiTitle")}
              className={styles.scientificName}
            >
              {bird.scientificName}
            </ExternalLink>
          </div>

          {isLoading && <Spinner />}

          {error && <p className="color-red">{t("fetchError")}</p>}

          {detections?.map((detection) => {
            const isCurrent = currentDetection?.id === detection.id;

            return (
              <DetectionRow
                key={detection.id}
                detection={detection}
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
