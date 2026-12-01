import type { AppProps } from "next/app";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import Head from "next/head";
import Script from "next/script";
import { SWRConfig } from "swr";
import { ModalProvider } from "contexts/ModalContext";
import { useIsLocalhost } from "hooks/useIsLocalhost";
import { useRestoreLanguage } from "hooks/useRestoreLanguage";

import "styles/index.scss";

// Downloaded at build time and served from our own site. The subsets listed
// here are preloaded, other alphabets (like Cyrillic) load when needed
const alegreya = Alegreya({
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const alegreyaSans = Alegreya_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
});

export default function App({ Component, pageProps }: AppProps) {
  const isLocalhost = useIsLocalhost();
  useRestoreLanguage();

  return (
    <>
      <style jsx global>{`
        :root {
          --font-alegreya: ${alegreya.style.fontFamily};
          --font-alegreya-sans: ${alegreyaSans.style.fontFamily};
        }
      `}</style>

      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#2b4a3d" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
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
