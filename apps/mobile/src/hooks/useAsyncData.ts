import { useCallback, useEffect, useState } from "react";
import { loadCached, saveCached } from "@/data/offlineCache";

type Options<T> = {
  initialData: T;
  initialLoading?: boolean; // false when nothing loads until the user acts (e.g. admin login)
  onError?: (error: unknown) => void; // e.g. the admin page goes back to login on a 401
  // Offline copy: show the last saved answer at once, and keep it when the server can't be reached.
  cacheKey?: string; // e.g. "products"; leave out for data that must always be fresh (admin)
};

// The one way screens load data: the first load starts by itself, reload() is for
// pull-to-refresh and Refresh buttons, and old data stays visible when a refresh fails.
// fetchData must keep the same identity between renders (module-level function or useCallback);
// null = nothing to load yet.
export function useAsyncData<T>(
  fetchData: (() => Promise<T>) | null,
  { initialData, initialLoading = true, onError, cacheKey }: Options<T>,
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(initialLoading);
  const [error, setError] = useState<unknown>(null);
  // When the data on screen came from the server (ISO timestamp), so a failed refresh can say
  // "showing data from 3 Dec, 14:20". null = nothing loaded yet.
  const [dataFrom, setDataFrom] = useState<string | null>(null);

  // State is only set in .then/.catch/.finally callbacks (when the answer arrives), so this
  // is safe to start from an effect (lint rule set-state-in-effect: no extra render).
  const fetchAndStore = useCallback(async () => {
    if (!fetchData) return;
    return fetchData()
      .then((result) => {
        setData(result);
        setError(null);
        setDataFrom(new Date().toISOString());
        if (cacheKey) void saveCached(cacheKey, result);
      })
      .catch((e: unknown) => {
        setError(e);
        onError?.(e);
      })
      .finally(() => setLoading(false));
  }, [fetchData, onError, cacheKey]);

  // A user action (not an effect), so the spinner can be shown right away.
  const reload = useCallback(() => {
    setLoading(true);
    return fetchAndStore();
  }, [fetchAndStore]);

  // First load: the offline copy first (if any), so the screen has something to show at once
  // and works without the server; then the server. One after the other, so a slow copy can
  // never overwrite a fresh server answer.
  useEffect(() => {
    let cancelled = false; // e.g. the user left the screen before the copy was read
    const readCopy = cacheKey ? loadCached<T>(cacheKey) : Promise.resolve(null);
    void readCopy.then((copy) => {
      if (cancelled) return;
      if (copy) {
        setData(copy.data);
        setDataFrom(copy.savedAt);
      }
      return fetchAndStore();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAndStore, cacheKey]);

  return { data, setData, loading, error, dataFrom, reload };
}

export function errorMessage(error: unknown): string | null {
  if (error === null) return null;
  return error instanceof Error ? error.message : "Something went wrong.";
}
