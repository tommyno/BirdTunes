// fuglebilder.net names its species pages after the Norwegian name,
// folded to plain letters: "Svarthvit fluesnapper" → /fugler/svarthvit-fluesnapper
export const getFuglebilderUrl = (norwegianName: string) => {
  const slug = norwegianName
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  return `https://fuglebilder.net/fugler/${slug}`;
};
