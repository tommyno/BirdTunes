import { useRouter } from "next/router";
import { Locale, translations } from "constants/translations";
import { getQueryParam } from "hooks/useQueryParams";

export type TranslationKey = keyof typeof translations;

export const useTranslation = () => {
  const { query } = useRouter();
  const locale = getQueryParam({
    value: query.lang,
    defaultValue: "en",
  }) as Locale;

  // Languages without their own translations fall back to English
  const t = (key: TranslationKey): string =>
    translations[key][locale] ?? translations[key].en;

  return { t, locale };
};
