import React from "react";

import { FAVOURITES_STORAGE_KEY } from "constants/storage";
import { Favourite } from "types/favourites";
import { useTranslation } from "hooks/useTranslation";
import { useLocalStorageCache } from "hooks/useLocalStorageCache";
import { StationList } from "components/StationList";

export const Favourites: React.FC = () => {
  const { t } = useTranslation();
  const favourites =
    useLocalStorageCache<Favourite[]>(FAVOURITES_STORAGE_KEY) ?? [];

  if (favourites.length === 0) {
    return null;
  }

  return (
    <div>
      <h2>{t("favourites")}</h2>
      <StationList stations={favourites} />
    </div>
  );
};
