import type { AppProps } from "next/app";
import { Nunito } from "next/font/google";
import Head from "next/head";
import Script from "next/script";
import { SWRConfig } from "swr";
import { ModalProvider } from "contexts/ModalContext";
import { useIsLocalhost } from "hooks/useIsLocalhost";
import { useRestoreSettings } from "hooks/useRestoreSettings";

import "styles/index.scss";

// Downloaded at build time and served from our own site. The subsets listed
// here are preloaded, other alphabets (like Cyrillic) load when needed
// Loaded as one variable font: asking for single weights makes Google return
// file URLs that Turbopack can't load. No italic file: the Latin names are the
// only italic text, and the browser's slanted version looks almost the same
const nunito = Nunito({
  subsets: ["latin"],
  weight: "variable",
  style: "normal",
});

export default function App({ Component, pageProps }: AppProps) {
  const isLocalhost = useIsLocalhost();
  useRestoreSettings();

  return (
    <>
      <style jsx global>{`
        :root {
          --font-nunito: ${nunito.style.fontFamily};
        }
      `}</style>

      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#12432f" />
        {/* The ICO needs sizes, or Chrome picks it over the SVG. The SVG is
            last so browsers that support it use it, and it follows the
            light/dark theme */}
        <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="BirdTunes" />
        <link rel="manifest" href="/site.webmanifest" />
      </Head>

      <SWRConfig
        value={{
          errorRetryCount: 2,
          dedupingInterval: 5000,
          revalidateOnFocus: false,
        }}
      >
        <ModalProvider>
          <Component {...pageProps} />
        </ModalProvider>
      </SWRConfig>

      {/* Skip tracking for localhost/dev */}
      {!isLocalhost && (
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="fb88d8e1-5cd5-4760-b4ea-378c12c6301c"
          strategy="lazyOnload"
        />
      )}
    </>
  );
}
