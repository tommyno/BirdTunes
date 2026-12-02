// localStorage can be full, or blocked entirely (e.g. Safari with site data
// blocked), and then every call throws. It is only used as a cache and for
// preferences, so the app keeps working without it.

const removeItem = (key: string) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to clean up when storage is unavailable
  }
};

// Read a JSON value from localStorage. Returns null on the server and when
// the stored value is missing, corrupted or can't be read.
export const getItem = <T>(key: string): T | null => {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  } catch {
    removeItem(key);
    return null;
  }
};

// Write a value to localStorage as JSON. Skipped when storage is full or
// blocked.
export const setItem = (key: string, value: unknown) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[storage] Could not save "${key}":`, error);
  }
};
