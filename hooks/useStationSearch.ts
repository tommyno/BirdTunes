import useSWR from "swr";

import { SearchStation } from "types/api";
import { useDebouncedValue } from "hooks/useDebouncedValue";
import { fetchGraphQL } from "utils/fetcher";

const STATION_BY_ID_QUERY = `query ($id: ID!) {
  station(id: $id) { id name }
}`;

const STATIONS_BY_NAME_QUERY = `query ($query: String) {
  stations(query: $query, first: 10) { nodes { id name } }
}`;

// A number is looked up as a station id, anything else as a name
const searchStations = async (query: string): Promise<SearchStation[]> => {
  if (/^\d+$/.test(query)) {
    const { station } = await fetchGraphQL<{ station: SearchStation | null }>(
      STATION_BY_ID_QUERY,
      { id: query }
    );
    return station ? [station] : [];
  }

  const { stations } = await fetchGraphQL<{
    stations: { nodes: SearchStation[] };
  }>(STATIONS_BY_NAME_QUERY, { query });
  return stations.nodes;
};

// GraphQL, since the REST API can't search stations. The query is in the SWR
// key, so a slow response for an older query never replaces newer results
export const useStationSearch = (query: string) => {
  const debouncedQuery = useDebouncedValue(query.trim(), 300);

  const { data, isLoading } = useSWR(
    debouncedQuery ? ["stationSearch", debouncedQuery] : null,
    // An unknown id answers 404. That and other failures show "no results"
    ([, searchQuery]) => searchStations(searchQuery).catch(() => []),
    // Keeps the last results on screen while the next ones load
    { keepPreviousData: true }
  );

  // Clearing the input clears the results right away
  if (!query.trim()) return { data: [], isLoading: false };

  return { data: data ?? [], isLoading };
};
