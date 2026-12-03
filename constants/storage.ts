export const FAVOURITES_STORAGE_KEY = "birdtunes-favourites";
export const LANGUAGE_STORAGE_KEY = "birdtunes-lang";
export const APP_STATION_STORAGE_KEY = "birdtunes-app-station";

export const getStationCacheKey = (stationId: string) =>
  `birdtunes-station-${stationId}`;

export const getSpeciesCacheKey = (stationId: string, period: string) =>
  `birdtunes-species-${stationId}-${period}`;
