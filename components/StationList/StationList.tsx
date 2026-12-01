import React from "react";
import Link from "next/link";

import { Favourite } from "types/favourites";
import { useQueryParam } from "hooks/useQueryParams";
import { buildHref } from "utils/url";
import styles from "./StationList.module.scss";

type Props = {
  stations: Favourite[];
};

export const StationList: React.FC<Props> = ({ stations }) => {
  const [lang] = useQueryParam({ key: "lang" });

  return (
    <ul className={styles.list}>
      {stations.map(({ stationId, stationName }) => (
        <li key={stationId} className={styles.item}>
          <Link
            className={styles.link}
            href={buildHref("/", { station: stationId, lang })}
          >
            <span className={styles.name}>{stationName}</span>
            <span className={styles.stationId}>#{stationId}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};
