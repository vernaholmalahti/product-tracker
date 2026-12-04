import AsyncStorage from "@react-native-async-storage/async-storage";
import { type CachedData, parseCachedJson, toCachedJson } from "@/domain/cachedData";

// The last server answers, kept on the phone so Ripe can still be browsed when the server
// (the Mac) can't be reached. Keys look like "ripe.cache.v1:products" or "ripe.cache.v1:product:solein".
// Errors are ignored on purpose: the copy is a convenience, the app works without it.
const KEY_PREFIX = "ripe.cache.v1:";

export async function loadCached<T>(name: string): Promise<CachedData<T> | null> {
  try {
    return parseCachedJson<T>(await AsyncStorage.getItem(KEY_PREFIX + name));
  } catch {
    return null;
  }
}

export async function saveCached<T>(name: string, data: T): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY_PREFIX + name, toCachedJson(data, new Date()));
  } catch {
    // not saved this time – the next successful load tries again
  }
}
