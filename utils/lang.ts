import { GetServerSideProps } from "next";

// Renders the page per request, so _document.tsx can read ?lang from the
// query and set a correct <html lang>. Shared by every page that needs it.
export const getLangServerSideProps: GetServerSideProps = async () => ({
  props: {},
});
