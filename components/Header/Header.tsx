import React from "react";
import Link from "next/link";

import { useTranslation } from "hooks/useTranslation";
import { useQueryParam } from "hooks/useQueryParams";
import { buildHref } from "utils/url";
import { Icon } from "components/Icon";
import { LanguageSwitcher } from "components/LanguageSwitcher";
import { Logo } from "components/Logo";
import styles from "./Header.module.scss";

type Props = {
  showArrow?: boolean;
};

export const Header: React.FC<Props> = ({ showArrow = true }) => {
  const { t } = useTranslation();
  const [lang] = useQueryParam({ key: "lang" });

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <Link href={buildHref("/", { lang })} className={styles.logoWrap}>
          {showArrow && (
            <>
              <Icon name="arrowLeft" className={styles.arrow} />
              <span className="visually-hidden">{t("backToHomepage")}</span>
            </>
          )}
          <Logo />
          <span>BirdTunes</span>
        </Link>
      </h1>
      <LanguageSwitcher />
    </header>
  );
};
