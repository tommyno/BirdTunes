import React from "react";

import { BirdModalData } from "types/birdModal";
import { useTranslation } from "hooks/useTranslation";
import { timeAgo } from "utils/date";
import { formatNumber } from "utils/number";
import { useModal } from "contexts/ModalContext";
import { Icon } from "components/Icon";
import styles from "./BirdCard.module.scss";

// isPriority loads the photo right away, for cards in the first screen
type Props = {
  data: BirdModalData;
  isPriority?: boolean;
};

export const BirdCard: React.FC<Props> = ({ data, isPriority }) => {
  const { openBirdModal } = useModal();
  const { t, locale } = useTranslation();

  const handleClick = () => {
    openBirdModal(data);
  };

  // role="button" doesn't give a div keyboard support, so add it here
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openBirdModal(data);
  };

  return (
    <div
      className={styles.card}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <div className={styles.imageWrap}>
        <div className={styles.photo}>
          <img
            src={data.imageUrl}
            alt={data.commonName}
            className="fade-in-image fade-in-image-remove"
            loading={isPriority ? "eager" : "lazy"}
            fetchPriority={isPriority ? "high" : "auto"}
            width={400}
            height={400}
            onLoad={(e) =>
              e.currentTarget.classList.remove("fade-in-image-remove")
            }
          />
        </div>

        <div className={styles.observations}>
          <Icon name="sound" className={styles.soundIcon} />
          {formatNumber(data.detections.total, locale)}
        </div>
      </div>

      <h3 className={styles.title}>{data.commonName}</h3>

      <p className={styles.heardFor}>{timeAgo(data.latestDetectionAt, t)}</p>
    </div>
  );
};
