import { Fragment } from "react";
import { useRouter } from "next/router";

import { getQueryParam, setQueryParams } from "hooks/useQueryParams";
import { storeLanguage } from "hooks/useRestoreLanguage";
import { useTranslation } from "hooks/useTranslation";
import { Icon } from "components/Icon";
import styles from "./LanguageSwitcher.module.scss";

// This list is identical to Birdweather's language list
const languages = [
  { code: "en", name: "English" },
  { code: "no", name: "Norsk" },
  { code: "af", name: "Afrikaans" },
  { code: "ar", name: "Arabic" },
  { code: "zh", name: "Chinese" },
  { code: "cs", name: "Czech" },
  { code: "da", name: "Danish" },
  { code: "nl", name: "Dutch" },
  { code: "fi", name: "Finnish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "hu", name: "Hungarian" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "pl", name: "Polish" },
  { code: "pt-BR", name: "Portuguese (Brazil)" },
  { code: "pt-PT", name: "Portuguese (Portugal)" },
  { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" },
  { code: "sk", name: "Slovak" },
  { code: "sl", name: "Slovenian" },
  { code: "es", name: "Spanish" },
  { code: "sv", name: "Swedish" },
  { code: "th", name: "Thai" },
  { code: "tr", name: "Turkish" },
  { code: "uk", name: "Ukrainian" },
];

export const LanguageSwitcher = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const currentLang = getQueryParam({
    value: router.query.lang,
    defaultValue: "en",
  });

  const handleLanguageChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newLang = e.target.value;

    // Data fetches have the locale in their keys, so they reload by
    // themselves when the query param changes
    storeLanguage(newLang);
    await setQueryParams({ router, params: { lang: newLang } });
  };

  const currentName = languages.find(({ code }) => code === currentLang)?.name;

  // The select lies invisible on top of the name. On its own, Safari makes it
  // as wide as the longest language
  return (
    <div className={styles.wrap}>
      <Icon name="globe" className={styles.globe} />
      <span className={styles.name} aria-hidden="true">
        {currentName ?? currentLang}
      </span>
      <Icon name="chevronDown" className={styles.chevron} />

      <select
        value={currentLang}
        onChange={handleLanguageChange}
        className={styles.select}
        aria-label={t("language")}
      >
        {languages.map((lang, index) => (
          <Fragment key={lang.code}>
            {index === 2 && <hr />}
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          </Fragment>
        ))}
      </select>
    </div>
  );
};
