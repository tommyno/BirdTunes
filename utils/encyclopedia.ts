type GetEncyclopediaUrlProps = {
  commonName: string;
  scientificName: string;
  lang: string;
};

// Link to an article about the bird in the chosen language.
// Norwegian goes to Store norske leksikon, every other language to its own
// Wikipedia (pt-BR and pt-PT share one). Wikipedia is searched by scientific
// name, which is the same in every language: it opens the article directly
// when one matches, otherwise it shows search results.
export const getEncyclopediaUrl = ({
  commonName,
  scientificName,
  lang,
}: GetEncyclopediaUrlProps) => {
  if (lang === "no") {
    return `https://snl.no/${commonName.toLowerCase()}`;
  }

  const wikipediaLanguage = lang.split("-")[0];
  const query = new URLSearchParams({ search: scientificName, go: "Go" });

  return `https://${wikipediaLanguage}.wikipedia.org/w/index.php?${query}`;
};
