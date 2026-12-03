import { useCallback, useEffect, useState } from "react";
import { getMarkets, getProducts } from "@/data/api/client";
import type { Market, ProductSummary } from "@/domain/types";

// A custom hook: a function starting with "use" that bundles state + effects,
// so screens don't repeat the same loading/error code.
export function useProducts() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [markets, setMarkets] = useState<Market[]>([]); // for the market filter
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Starts the requests and stores the answer. State is only set inside .then/.catch/.finally
  // callbacks, i.e. later, when the answer arrives – so it's safe to start from an effect
  // (setting state right away inside an effect causes an extra render: lint rule set-state-in-effect).
  // useCallback keeps the same function between renders, so it can be a dependency of useEffect.
  const fetchAndStore = useCallback(
    () =>
      // Promise.all runs both requests at the same time instead of one after the other.
      Promise.all([getProducts(), getMarkets()])
        .then(([loadedProducts, loadedMarkets]) => {
          setProducts(loadedProducts);
          setMarkets(loadedMarkets);
          setError(null);
        })
        .catch((e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong."))
        .finally(() => setLoading(false)),
    [],
  );

  // Pull to refresh (a user action, not an effect): show the spinner first, then fetch.
  const reload = useCallback(() => {
    setLoading(true);
    return fetchAndStore();
  }, [fetchAndStore]);

  useEffect(() => {
    void fetchAndStore(); // "void" = we start the promise on purpose without awaiting it
  }, [fetchAndStore]);

  return { products, markets, loading, error, reload };
}
