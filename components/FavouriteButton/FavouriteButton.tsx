import React, { useState } from "react";

import { FAVOURITES_STORAGE_KEY } from "constants/storage";
import { Favourite } from "types/favourites";
import { useTranslation } from "hooks/useTranslation";
import { classNames } from "utils/classNames";
import { getItem, setItem } from "utils/localStorage";
import { Icon } from "components/Icon";
import styles from "./FavouriteButton.module.scss";

const getFavourites = () => getItem<Favourite[]>(FAVOURITES_STORAGE_KEY) ?? [];

type Props = {
  stationId: string;
  stationName: string;
  className?: string;
};

export const FavouriteButton: React.FC<Props> = ({
  stationId,
  stationName,
  className,
}) => {
  const { t } = useTranslation();

  const [isFavourite, setIsFavourite] = useState(() =>
    getFavourites().some((fav) => fav.stationId === stationId)
  );

  const handleFavourite = () => {
    const favourites = getFavourites();
    const updatedFavourites = isFavourite
      ? favourites.filter((fav) => fav.stationId !== stationId)
      : [...favourites, { stationId, stationName }];

    setItem(FAVOURITES_STORAGE_KEY, updatedFavourites);
    setIsFavourite(!isFavourite);
  };

  return (
    <button onClick={handleFavourite} className={className}>
      <Icon
        name="star"
        className={classNames(isFavourite && styles["-favourite"])}
      />
      {isFavourite ? t("removeFromFavourites") : t("addToFavourites")}
    </button>
  );
};
