import React, { useState } from "react";
import Link from "next/link";

import { Species } from "types/api";
import { useTranslation } from "hooks/useTranslation";
import { useQueryParam } from "hooks/useQueryParams";
import { classNames } from "utils/classNames";
import { formatNumber } from "utils/number";
import { cleanStationName, getPageTitle } from "utils/species";
import { buildHref } from "utils/url";
import { Icon } from "components/Icon";
import { FavouriteButton } from "components/FavouriteButton";
import styles from "./StationTitle.module.scss";

type Props = {
  speciesData?: Species[];
  speciesError?: Error | null;
  stationId: string;
  stationName?: string;
};

export const StationTitle: React.FC<Props> = ({
  speciesData,
  speciesError,
  stationId,
  stationName,
}) => {
  const { t } = useTranslation();
  const [lang] = useQueryParam({ key: "lang" });

  const [isExpanded, setIsExpanded] = useState(false);

  const totalDetections = speciesData?.reduce(
    (total, species) => total + species.detections.total,
    0,
  );

  // A dash keeps the badges in place until the numbers have loaded
  const speciesCount = speciesData
    ? formatNumber(speciesData.length, lang)
    : "–";
  const detectionsCount =
    totalDetections !== undefined ? formatNumber(totalDetections, lang) : "–";

  const displayName = cleanStationName(stationName) || t("loading");

  const handleShare = async () => {
    const url = window.location.href;
    const title = getPageTitle(displayName);
    const text = displayName;

    // Use native share dialog if available (mobile + some desktop browsers)
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        // User cancelled or share failed - fall through to clipboard
        if ((error as Error).name === "AbortError") return;
      }
    }

    // Fallback: copy url to clipboard
    await navigator.clipboard.writeText(url);
  };

  return (
    <div className={styles.wrap}>
      <h2>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          className={styles.titleButton}
          title={t("showMore")}
        >
          {displayName}
          <Icon
            name="chevronDown"
            className={classNames(
              styles.expandIcon,
              isExpanded && styles["-expanded"]
            )}
          />
        </button>
      </h2>

      {stationName && isExpanded && (
        <div className={styles.iconWrap}>
          <Link
            href={buildHref("/map", { station: stationId, lang })}
            className={styles.iconButton}
          >
            <Icon name="pin" />
            {t("map")}
          </Link>

          <button onClick={handleShare} className={styles.iconButton}>
            <Icon name="share" />
            {t("share")}
          </button>

          <FavouriteButton
            stationId={stationId}
            stationName={displayName}
            className={styles.iconButton}
          />
        </div>
      )}

      {!speciesError && (
        <p className={styles.totals}>
          <span>
            <strong>{speciesCount}</strong> {t("species")}
          </span>
          <span>
            <strong>{detectionsCount}</strong> {t("detections")}
          </span>
        </p>
      )}

      {speciesError && <p className="color-red">{speciesError.toString()}</p>}
    </div>
  );
};
