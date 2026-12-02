import { API_BASE_URL_GRAPHQL } from "constants/birdweather";
import { Species } from "types/api";

// Generic fetcher for SWR
export const fetcher = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.message || response.statusText;
    throw new Error(`Error: ${response.status} ${message}`);
  }

  return response.json();
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

// POST a query to the Birdweather GraphQL API and return its data. Pass
// user input as variables, never inside the query text. GraphQL reports
// query errors with status 200, so those are checked separately.
export const fetchGraphQL = async <T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> => {
  const response = await fetch(API_BASE_URL_GRAPHQL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }

  const { data, errors }: GraphQLResponse<T> = await response.json();

  if (errors?.length) {
    throw new Error(`Error: ${errors[0].message}`);
  }

  if (!data) {
    throw new Error("Error: GraphQL response without data");
  }

  return data;
};

// Custom fetcher that handles pagination for species endpoint
export const fetchAllSpeciesPages = async (url: string): Promise<Species[]> => {
  const allResults: Species[] = [];
  let currentPage = 1;

  // Loop through all pages (API returns max 100 per page)
  while (true) {
    const pageData = await fetcher<{ species: Species[] }>(
      `${url}&page=${currentPage}`
    );
    allResults.push(...pageData.species);

    // Exit loop when last page is reached (less than 100 results)
    if (pageData.species.length < 100) {
      break;
    }

    currentPage++;
  }

  return allResults;
};
