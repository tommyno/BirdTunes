import React from "react";
import Link from "next/link";

import { useQueryParam } from "hooks/useQueryParams";
import { useTranslation } from "hooks/useTranslation";
import { buildHref } from "utils/url";
import { Logo } from "components/Logo";
import styles from "./Footer.module.scss";

export const Footer: React.FC = () => {
  const [lang] = useQueryParam({ key: "lang" });
  const { t } = useTranslation();

  const homeHref = buildHref("/", { lang });

  return (
    <footer className={styles.footer}>
      <Link href={homeHref} className={styles.logoLink}>
        <Logo isSinging className={styles.logo} />
        <span className="visually-hidden">BirdTunes</span>
      </Link>
      <Link href={`${homeHref}#about`} className="link">
        {t("aboutBirdTunes")}
      </Link>
    </footer>
  );
};
