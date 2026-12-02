import React from "react";
import { useRouter } from "next/router";

import { API_BASE_URL } from "constants/birdweather";
import { getSpeciesCacheKey } from "constants/storage";
import { Species } from "types/api";
import { useTranslation, TranslationKey } from "hooks/useTranslation";
import { useQueryParams, setQueryParams } from "hooks/useQueryParams";
import { useCachedSWR } from "hooks/useCachedSWR";
import { getSortedSpeciesList } from "utils/species";
import { fetchAllSpeciesPages } from "utils/fetcher";
import { Spinner } from "components/Spinner";
import { LastUpdated } from "components/LastUpdated";
import { BirdCardGrid } from "components/BirdCardGrid";
import { BirdCard } from "components/BirdCard";
import { Tabs } from "components/Tabs";
import { StationTitle } from "components/StationTitle";
import { Block } from "components/Block";
import { NewSpecies } from "components/NewSpecies";
import { Search } from "components/Search";
import { LoadingDots } from "components/LoadingDots";

const sortOptions: { value: string; label: TranslationKey }[] = [
  { value: "active", label: "lastHeard" },
  { value: "observations", label: "mostVisits" },
  { value: "search", label: "search" },
];

// The widest grid row, and about the first screen on a phone. These photos
// skip lazy loading, since they decide when the page looks loaded
const PRIORITY_CARD_COUNT = 5;

type Props = {
  stationName?: string;
};

export const StationView: React.FC<Props> = ({ stationName }) => {
  const router = useRouter();
  const { t, locale } = useTranslation();

  const {
    station: stationId,
    period,
    sort,
    search,
  } = useQueryParams({ station: "", period: "all", sort: "active", search: "" });

  // Pages are server-rendered, so the query is ready on the first render
  const speciesUrl = stationId
    ? `${API_BASE_URL}/stations/${stationId}/species?locale=${locale}&period=${period}`
    : null;

  // Cached per station + period
  const {
    data,
    freshData: freshSpecies,
    cachedData,
    isLoading: isLoadingSpecies,
    error: speciesError,
  } = useCachedSWR<Species[]>({
    cacheKey: getSpeciesCacheKey(stationId, period),
    url: speciesUrl,
    fetcher: fetchAllSpeciesPages,
  });

  const displayData = data ?? [];
  const cachedSpecies = cachedData ?? [];

  const speciesList = getSortedSpeciesList({
    species: displayData,
    sort,
    search,
  });

  const handleSortBy = async (sortBy: string) => {
    const newParams: Record<string, string | null> = { sort: sortBy };

    // Remove search param when no longer in search view
    if (sortBy !== "search") {
      newParams.search = null;
    }

    await setQueryParams({ router, params: newParams });
  };

  return (
    <>
      <StationTitle
        speciesData={data}
        speciesError={speciesError}
        stationId={stationId}
        stationName={stationName}
      />

      <Block top="2" bottom="4">
        <Tabs
          options={sortOptions.map(({ value, label }) => ({
            value,
            label: t(label),
          }))}
          value={sort}
          onChange={handleSortBy}
        />
      </Block>

      {sort === "search" && <Search />}

      <NewSpecies
        cachedSpecies={cachedSpecies}
        freshSpecies={freshSpecies}
      />

      {isLoadingSpecies && (
        <Block center bottom="4">
          {cachedSpecies.length > 0 ? (
            <p className="color-muted">
              {t("updating")}
              <LoadingDots />
            </p>
          ) : (
            <Spinner />
          )}
        </Block>
      )}

      <div style={{ position: "relative" }}>
        <BirdCardGrid>
          {speciesList.map((species, index) => (
            <BirdCard
              key={species.id}
              data={{ ...species, stationId }}
              isPriority={index < PRIORITY_CARD_COUNT}
            />
          ))}
        </BirdCardGrid>

        <LastUpdated isUpdating={isLoadingSpecies} />
      </div>
    </>
  );
};
