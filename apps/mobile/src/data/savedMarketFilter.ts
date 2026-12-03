import AsyncStorage from "@react-native-async-storage/async-storage";
import { type MarketFilter, parseMarketFilter } from "@/domain/marketFilter";

// A market filter remembered on the device under its own key (e.g. My list's region choice).
// Errors are ignored on purpose: the filter is a convenience, the app works without it.

export async function loadMarketFilter(storageKey: string): Promise<MarketFilter | null> {
  try {
    return parseMarketFilter(await AsyncStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

export async function saveMarketFilter(storageKey: string, filter: MarketFilter): Promise<void> {
  try {
    await AsyncStorage.setItem(storageKey, JSON.stringify(filter));
  } catch {
    // not saved this time
  }
}
