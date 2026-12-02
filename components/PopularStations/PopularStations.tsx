import React from "react";

import { Favourite } from "types/favourites";
import { useTranslation } from "hooks/useTranslation";
import { StationList } from "components/StationList";

const popularStations: Favourite[] = [
  { stationId: "8588", stationName: "Nesodden (Norway)" },
  { stationId: "18836", stationName: "Lilleby (Sweden)" },
  { stationId: "12540", stationName: "Abbey Road Allotments (England)" },
  { stationId: "4445", stationName: "Würenlingen (Switzerland)" },
  { stationId: "11264", stationName: "Sanjiacun (China)" },
  { stationId: "17860", stationName: "Brisbane (Australia)" },
  { stationId: "19519", stationName: "Eastside Landing (Canada)" },
  { stationId: "19555", stationName: "Austin (USA)" },
  { stationId: "10737", stationName: "National park (Belize)" },
  { stationId: "30631", stationName: "Sachaguatusa (Ecuador)" },
  { stationId: "29486", stationName: "Hakusembe (Namibia)" },
  { stationId: "6977", stationName: "Pong Daeng (Thailand)" },
];

export const PopularStations: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div>
      <h2>{t("popularStations")}</h2>
      <StationList stations={popularStations} />
    </div>
  );
};
