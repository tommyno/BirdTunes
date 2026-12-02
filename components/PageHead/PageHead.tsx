import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import { SITE_URL } from "constants/site";
import { useTranslation } from "hooks/useTranslation";

type Props = {
  title: string;
  children?: React.ReactNode;
};

// Title and share tags every page has. Extra tags go in children
export const PageHead: React.FC<Props> = ({ title, children }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const description = t("pageDescription");
  // asPath keeps ?station=, so a shared station link leads back to the station
  const pageUrl = `${SITE_URL}${router.asPath}`;
  const imageUrl = `${SITE_URL}/open-graph-share.png`;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      {children}
    </Head>
  );
};
