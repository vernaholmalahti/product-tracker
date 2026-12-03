import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import { ALL_MARKETS, type MarketFilter, REGIONS } from "@/content/marketFilter";

// Like useState for a MarketFilter, but remembered on the device under `storageKey`,
// so e.g. My list opens with the region the user picked last time.
export function useSavedMarketFilter(storageKey: string) {
  const [filter, setFilter] = useState<MarketFilter>(ALL_MARKETS);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(storageKey)
      .then((json) => {
        const saved = parseMarketFilter(json);
        if (!cancelled && saved) setFilter(saved);
      })
      .catch(() => {}); // nothing saved or storage unavailable: keep "all markets"
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  const choose = useCallback(
    (next: MarketFilter) => {
      setFilter(next);
      AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => {});
    },
    [storageKey],
  );

  return [filter, choose] as const;
}

// Accepts only a filter that matches the MarketFilter type; anything else → null.
function parseMarketFilter(json: string | null): MarketFilter | null {
  if (!json) return null;
  try {
    const value = JSON.parse(json) as Record<string, unknown>;
    const regionIsKnown = REGIONS.some((r) => r.region === value.region);
    if (value.kind === "all") return ALL_MARKETS;
    if (value.kind === "region" && regionIsKnown) return value as MarketFilter;
    if (value.kind === "market" && regionIsKnown && typeof value.marketCode === "string") return value as MarketFilter;
    return null;
  } catch {
    return null;
  }
}
