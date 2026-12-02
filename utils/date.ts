import { TranslationKey } from "hooks/useTranslation";

// Return relative time, ex: 12 minutter siden / 16 timer siden / 2 dager siden
export const timeAgo = (date: string, t: (key: TranslationKey) => string) => {
  if (!date) {
    return;
  }
  const dateObject = new Date(date);

  const now = new Date();
  // A station clock that runs fast can report detections from the future
  const diff = Math.max(0, now.getTime() - dateObject.getTime());

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 60) {
    return `${minutes} ${t(minutes === 1 ? "minute" : "minutes")} ${t("ago")}`;
  } else if (hours < 24) {
    return `${hours} ${t(hours === 1 ? "hour" : "hours")} ${t("ago")}`;
  } else {
    return `${days} ${t(days === 1 ? "day" : "days")} ${t("ago")}`;
  }
};

// Remove the UTC offset (+02:00, -05:00 or Z), so the time shows as it was
// at the station instead of being converted to the viewer's time zone
const toLocalRecordedDate = (date: string) =>
  new Date(date.replace(/([+-]\d{2}:?\d{2}|Z)$/, ""));

// undefined = use the browser's default locale, except for Norwegian
export const toIntlLocale = (locale?: string | null) =>
  locale === "no" ? "no" : undefined;

// Building an Intl formatter is slow and the player re-renders its rows many
// times a second, so keep one formatter per locale
export const cachePerLocale = <Formatter>(
  createFormatter: (intlLocale: string | undefined) => Formatter
) => {
  const formatters = new Map<string | undefined, Formatter>();

  return (locale?: string | null) => {
    const intlLocale = toIntlLocale(locale);
    if (!formatters.has(intlLocale)) {
      formatters.set(intlLocale, createFormatter(intlLocale));
    }
    return formatters.get(intlLocale) as Formatter;
  };
};

const getShortDateFormat = cachePerLocale(
  (intlLocale) =>
    new Intl.DateTimeFormat(intlLocale, { month: "short", day: "numeric" })
);

const getTimeFormat = cachePerLocale(
  (intlLocale) =>
    new Intl.DateTimeFormat(intlLocale, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
);

// Ex: 11. sept (use local time, without timezone)
export const dateShort = (date?: string, locale?: string | null) => {
  if (!date) {
    return;
  }

  return getShortDateFormat(locale).format(toLocalRecordedDate(date));
};

// Ex: 14:20:46 or 2:20:46 PM
const formatTime = (dateObject: Date, locale?: string | null) =>
  getTimeFormat(locale).format(dateObject);

// Ex: 14:20:46 or 2:20:46 PM (use local time, without timezone)
export const timeDetailed = (date?: string, locale?: string | null) => {
  if (!date) {
    return;
  }

  return formatTime(toLocalRecordedDate(date), locale);
};

// Ex: 0:07 or 1:15
export const formatSeconds = (seconds: number) => {
  const wholeSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(wholeSeconds / 60);
  const remainingSeconds = String(wholeSeconds % 60).padStart(2, "0");

  return `${minutes}:${remainingSeconds}`;
};

export const timeDetailedNow = (locale?: string | null) =>
  formatTime(new Date(), locale);
