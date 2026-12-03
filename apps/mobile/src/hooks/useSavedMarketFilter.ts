import { useCallback, useEffect, useState } from "react";
import { loadMarketFilter, saveMarketFilter } from "@/data/savedMarketFilter";
import { ALL_MARKETS, type MarketFilter } from "@/domain/marketFilter";

// Like useState for a MarketFilter, but remembered on the device under `storageKey`,
// so e.g. My list opens with the region the user picked last time.
export function useSavedMarketFilter(storageKey: string) {
  const [filter, setFilter] = useState<MarketFilter>(ALL_MARKETS);

  useEffect(() => {
    let cancelled = false; // the screen may close before the saved filter is read
    void loadMarketFilter(storageKey).then((saved) => {
      if (!cancelled && saved) setFilter(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  const choose = useCallback(
    (next: MarketFilter) => {
      setFilter(next);
      void saveMarketFilter(storageKey, next);
    },
    [storageKey],
  );

  return [filter, choose] as const;
}
