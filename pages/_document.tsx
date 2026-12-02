import { Html, Head, Main, NextScript } from "next/document";

import { getQueryParam } from "hooks/useQueryParams";

type Props = {
  __NEXT_DATA__: {
    query: {
      lang?: string | string[];
    };
  };
};

export default function Document(props: Props) {
  const lang = getQueryParam({
    value: props.__NEXT_DATA__.query.lang,
    defaultValue: "en",
  });

  return (
    <Html lang={lang}>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
