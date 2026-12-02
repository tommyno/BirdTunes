import React from "react";
import Head from "next/head";

import { useTranslation } from "hooks/useTranslation";

type Props = {
  title: string;
  children?: React.ReactNode;
};

// Title and share tags every page has. Extra tags go in children
export const PageHead: React.FC<Props> = ({ title, children }) => {
  const { t } = useTranslation();

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={t("pageDescription")} />
      <meta name="og:title" content={title} />
      <meta name="og:description" content={t("pageDescription")} />
      <meta property="og:image" content="/open-graph-share.png" />
      {children}
    </Head>
  );
};
