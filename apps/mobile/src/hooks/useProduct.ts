import { useCallback, useEffect, useState } from "react";
import { ApiError, getProduct } from "@/data/api/client";
import type { ProductDetail } from "@/domain/types";

// Loads one product with its timelines. Same pattern as useProducts.
export function useProduct(slug: string) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false); // 404: retrying won't help

  // [slug] = recreate this function when the slug changes, which re-runs the effect.
  // State is only set in .then/.catch/.finally callbacks (when the answer arrives),
  // so it's safe to start from an effect – same pattern as useProducts.
  const fetchAndStore = useCallback(
    () =>
      getProduct(slug)
        .then((loaded) => {
          setProduct(loaded);
          setNotFound(false);
          setError(null);
        })
        .catch((e: unknown) => {
          setNotFound(e instanceof ApiError && e.status === 404);
          setError(e instanceof Error ? e.message : "Something went wrong.");
        })
        .finally(() => setLoading(false)),
    [slug],
  );

  // Pull to refresh / "Try again": show the spinner first, then fetch.
  const reload = useCallback(() => {
    setLoading(true);
    return fetchAndStore();
  }, [fetchAndStore]);

  useEffect(() => {
    void fetchAndStore();
  }, [fetchAndStore]);

  return { product, loading, error, notFound, reload };
}
