import React from "react";
import Link from "next/link";

import { useTranslation } from "hooks/useTranslation";
import { useQueryParam } from "hooks/useQueryParams";
import { buildHref } from "utils/url";
import { Icon } from "components/Icon";
import styles from "./MapLink.module.scss";

export const MapLink: React.FC = () => {
  const { t } = useTranslation();
  const [lang] = useQueryParam({ key: "lang" });

  return (
    <Link
      href={buildHref("/map", { lang })}
      className={styles.link}
      aria-label={t("showMap")}
    >
      <Icon name="pin" className={styles.icon} />
      <span className={styles.label}>{t("showMap")}</span>
      <span className={styles.shortLabel}>{t("map")}</span>
    </Link>
  );
};
