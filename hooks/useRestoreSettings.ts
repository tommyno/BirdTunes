import { useEffect, useRef } from "react";
import { useRouter } from "next/router";

import { APP_STATION_STORAGE_KEY, LANGUAGE_STORAGE_KEY } from "constants/storage";
import { getQueryParam, setQueryParams } from "hooks/useQueryParams";
import { getItem, setItem } from "utils/localStorage";
import { isStandaloneApp } from "utils/pwa";

// Remember the chosen language so it can be restored on visits without ?lang
export const storeLanguage = (lang: string) => {
  setItem(LANGUAGE_STORAGE_KEY, lang);
};

const getStoredLanguage = () => {
  const storedLang = getItem<string>(LANGUAGE_STORAGE_KEY);
  if (typeof storedLang !== "string" || storedLang === "en") return null;

  return storedLang;
};

const getAppStation = () => {
  const appStation = getItem<string>(APP_STATION_STORAGE_KEY);
  if (typeof appStation !== "string") return null;

  return appStation;
};

// Restore settings that are missing from the url:
// - the language, on every visit without ?lang, so it survives links and
//   direct visits that drop the query param
// - the station, when the home screen app starts without ?station. Android
//   opens installed apps on the front page, while iOS keeps the url the app
//   was added from. The app's station is the one it was installed from, or
//   else the first one opened in it. Stations visited later don't change it
export const useRestoreSettings = () => {
  const router = useRouter();
  const hasStartedRef = useRef(false);

  const station = getQueryParam({ value: router.query.station });
  const isFrontPage = router.pathname === "/";

  // Fired in the browser tab the app is installed from (Chromium browsers).
  // On Android the app shares storage with the browser
  useEffect(() => {
    if (!station) return;

    const handleAppInstalled = () => setItem(APP_STATION_STORAGE_KEY, station);

    window.addEventListener("appinstalled", handleAppInstalled);
    return () => window.removeEventListener("appinstalled", handleAppInstalled);
  }, [station]);

  useEffect(() => {
    if (!router.isReady) return;

    // Only the first page the app opens on gets the station, so the user can
    // still go to the front page afterwards
    const isAppStart = !hasStartedRef.current;
    hasStartedRef.current = true;

    const missingParams: Record<string, string> = {};

    const storedLang = getStoredLanguage();
    if (!router.query.lang && storedLang) {
      missingParams.lang = storedLang;
    }

    if (isFrontPage && isStandaloneApp()) {
      const appStation = getAppStation();

      if (isAppStart && !station && appStation) {
        missingParams.station = appStation;
      }

      // Apps installed without the event above (before it was added, or from
      // Firefox) get the first station opened in them
      if (station && !appStation) {
        setItem(APP_STATION_STORAGE_KEY, station);
      }
    }

    if (Object.keys(missingParams).length === 0) return;

    // One update for both params: two updates at once would each start from
    // the same query, and the last one would drop the other's param
    setQueryParams({ router, params: missingParams });
  }, [router, station, isFrontPage]);

  // The html lang attribute is set server-side, but shallow query updates
  // (like the restore above) skip the server, so mirror it client-side too
  useEffect(() => {
    if (!router.isReady) return;

    document.documentElement.lang = getQueryParam({
      value: router.query.lang,
      defaultValue: "en",
    });
  }, [router]);
};
