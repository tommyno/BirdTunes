import React, { useState } from "react";

import { useTranslation } from "hooks/useTranslation";
import { useQueryParam } from "hooks/useQueryParams";
import { Icon } from "components/Icon";
import { Input } from "components/Input";
import styles from "./Search.module.scss";

export const Search: React.FC = () => {
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useQueryParam({
    key: "search",
    defaultValue: "",
  });
  // Starts from the url, then the input leads. Copying every url update back
  // would undo keystrokes typed while an earlier update was still on its way.
  const [inputValue, setInputValue] = useState(searchValue);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setSearchValue(value || null);
  };

  const handleClear = () => {
    setInputValue("");
    setSearchValue(null);
  };

  return (
    <div className={styles.wrap}>
      <Input
        value={inputValue}
        handleChange={handleInputChange}
        autoFocus={true}
        placeholder={t("searchPlaceholder")}
      />

      {inputValue && (
        <button
          onClick={handleClear}
          className={styles.button}
          aria-label={t("clearSearch")}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
};
