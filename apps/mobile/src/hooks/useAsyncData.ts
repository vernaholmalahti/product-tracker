import { useCallback, useEffect, useState } from "react";

type Options<T> = {
  initialData: T;
  initialLoading?: boolean; // false when nothing loads until the user acts (e.g. admin login)
  onError?: (error: unknown) => void; // e.g. the admin page goes back to login on a 401
};

// The one way screens load data: the first load starts by itself, reload() is for
// pull-to-refresh and Refresh buttons, and old data stays visible when a refresh fails.
// fetchData must keep the same identity between renders (module-level function or useCallback);
// null = nothing to load yet.
export function useAsyncData<T>(
  fetchData: (() => Promise<T>) | null,
  { initialData, initialLoading = true, onError }: Options<T>,
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(initialLoading);
  const [error, setError] = useState<unknown>(null);

  // State is only set in .then/.catch/.finally callbacks (when the answer arrives), so this
  // is safe to start from an effect (lint rule set-state-in-effect: no extra render).
  const fetchAndStore = useCallback(async () => {
    if (!fetchData) return;
    return fetchData()
      .then((result) => {
        setData(result);
        setError(null);
      })
      .catch((e: unknown) => {
        setError(e);
        onError?.(e);
      })
      .finally(() => setLoading(false));
  }, [fetchData, onError]);

  // A user action (not an effect), so the spinner can be shown right away.
  const reload = useCallback(() => {
    setLoading(true);
    return fetchAndStore();
  }, [fetchAndStore]);

  useEffect(() => {
    void fetchAndStore();
  }, [fetchAndStore]);

  return { data, setData, loading, error, reload };
}

export function errorMessage(error: unknown): string | null {
  if (error === null) return null;
  return error instanceof Error ? error.message : "Something went wrong.";
}
