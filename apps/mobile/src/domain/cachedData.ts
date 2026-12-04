// Offline copies of what the server sent last time (stored by data/offlineCache.ts).
// Pure functions – tested in cachedData.test.ts.

export type CachedData<T> = {
  savedAt: string; // ISO timestamp: when this copy was saved
  data: T;
};

export function toCachedJson<T>(data: T, now: Date): string {
  const entry: CachedData<T> = { savedAt: now.toISOString(), data };
  return JSON.stringify(entry);
}

// Missing or broken copies give null (the screen then just waits for the server).
// The data itself is not checked field by field: it is our own earlier server answer, and the
// storage key has a version (".v1") that changes if the API's shape ever changes.
export function parseCachedJson<T>(json: string | null): CachedData<T> | null {
  if (!json) return null;
  try {
    const value = JSON.parse(json) as Partial<CachedData<T>>;
    if (typeof value.savedAt !== "string" || Number.isNaN(Date.parse(value.savedAt))) return null;
    if (value.data === undefined || value.data === null) return null;
    return { savedAt: value.savedAt, data: value.data };
  } catch {
    return null;
  }
}
