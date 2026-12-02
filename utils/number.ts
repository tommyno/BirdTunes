import { cachePerLocale } from "utils/date";

const getNumberFormat = cachePerLocale(
  (intlLocale) => new Intl.NumberFormat(intlLocale)
);

// Ex: 94 821 or 94,821
export const formatNumber = (value: number, locale?: string | null) =>
  getNumberFormat(locale).format(value);
