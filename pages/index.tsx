import { useRouter } from "next/router";

import {
  API_BASE_URL,
  API_ORIGIN,
  MEDIA_ORIGIN,
} from "constants/birdweather";
import { getStationCacheKey } from "constants/storage";
import { getQueryParam } from "hooks/useQueryParams";
import { getPageTitle } from "utils/species";
import { fetcher } from "utils/fetcher";
import { useCachedSWR } from "hooks/useCachedSWR";
import { Station } from "types/api";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import { PageHead } from "components/PageHead";
import { StationView } from "components/StationView";
import { PopularStations } from "components/PopularStations";
import { About } from "components/About";
import { Flow } from "components/Flow";
import { StationSearch } from "components/StationSearch";
import { Favourites } from "components/Favourites";

export default function Home() {
  const router = useRouter();

  const stationId = getQueryParam({
    value: router.query.station,
  });

  const { data: displayStation } = useCachedSWR<Station>({
    cacheKey: getStationCacheKey(stationId),
    url: stationId ? `${API_BASE_URL}/stations/${stationId}` : null,
    fetcher,
  });

  const title = getPageTitle(displayStation?.name);

  return (
    <>
      <PageHead title={title}>
        {/* Open the API and photo connections while the page's script loads,
            so the species list and first bird photos arrive sooner */}
        {stationId && (
          <>
            <link rel="preconnect" href={API_ORIGIN} crossOrigin="anonymous" />
            <link rel="preconnect" href={MEDIA_ORIGIN} />
          </>
        )}
      </PageHead>

      <Header showArrow={!!stationId} />

      <main className="wrap">
        {/* Show when no station is selected */}
        {!stationId && (
          <div className="smallWrap">
            <Flow space="xlarge" fixed>
              <StationSearch />
              <Favourites />
              <PopularStations />
              <About />
            </Flow>
          </div>
        )}

        {/* Show when a station is selected */}
        {stationId && <StationView stationName={displayStation?.name} />}
      </main>

      <Footer />
    </>
  );
}

export { getLangServerSideProps as getServerSideProps } from "utils/lang";
