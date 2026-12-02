import React from "react";
import Link from "next/link";

import { useQueryParam } from "hooks/useQueryParams";
import { buildHref } from "utils/url";
import { ExternalLink } from "components/ExternalLink";
import { Icon } from "components/Icon";
import styles from "./Footer.module.scss";

export const Footer: React.FC = () => {
  const [lang] = useQueryParam({ key: "lang" });

  return (
    <div className={styles.footer}>
      <p>
        <Link href={buildHref("/", { lang })}>BirdTunes</Link>
      </p>
      <ExternalLink
        href="https://github.com/tommyno/birdtunes"
        className={styles.github}
      >
        Github
        <Icon name="arrowUpRight" />
      </ExternalLink>
    </div>
  );
};
