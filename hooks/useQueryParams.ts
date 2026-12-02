import { useRouter, NextRouter } from "next/router";

type GetQueryParamProps = {
  value: string | string[] | undefined;
  defaultValue?: string;
};

type SetQueryParamsProps = {
  router: NextRouter;
  params: Record<string, string | null | undefined>;
};

type UseQueryParamProps = {
  key: string;
  defaultValue?: string;
};

// Safely gets a string value from Next.js query params
// Handles both string and string[] cases, returns first value if array
export const getQueryParam = ({ value, defaultValue }: GetQueryParamProps) => {
  if (Array.isArray(value)) {
    return value[0] || defaultValue || "";
  }
  return value || defaultValue || "";
};

// Set query parameters (single or multiple). A shallow update that replaces
// the current history entry instead of adding one.
export const setQueryParams = async ({ router, params }: SetQueryParamsProps) => {
  const currentQuery = { ...router.query };

  // Apply updates
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") {
      delete currentQuery[key];
    } else {
      currentQuery[key] = value;
    }
  });

  await router.replace(
    {
      pathname: router.pathname,
      query: currentQuery,
    },
    undefined,
    { shallow: true }
  );
};

// Read several query parameters, each with a default for when it's missing
export const useQueryParams = <Key extends string>(
  defaults: Record<Key, string>
) => {
  const { query } = useRouter();

  const entries = Object.entries<string>(defaults).map(([key, defaultValue]) => [
    key,
    getQueryParam({ value: query[key], defaultValue }),
  ]);

  return Object.fromEntries(entries) as Record<Key, string>;
};

// Read and set a single query parameter
export const useQueryParam = ({ key, defaultValue }: UseQueryParamProps) => {
  const router = useRouter();
  const value = getQueryParam({ value: router.query[key], defaultValue });

  const setValue = (newValue: string | null | undefined) =>
    setQueryParams({ router, params: { [key]: newValue } });

  return [value, setValue] as const;
};
