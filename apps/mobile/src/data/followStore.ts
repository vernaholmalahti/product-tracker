import AsyncStorage from "@react-native-async-storage/async-storage";
import { type FollowRecord, parseFollowRecords } from "@/domain/followRecords";

// The ONLY file that reads or writes My list on the device.
// AsyncStorage = a small key → text store on the phone (localStorage in the web version).
// ".v1" in the key: if the format ever changes, a new key avoids reading old data wrongly.
const STORAGE_KEY = "ripe.follows.v1";

export async function loadFollowRecords(): Promise<FollowRecord[]> {
  try {
    return parseFollowRecords(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return []; // storage unavailable: start with an empty list rather than crash
  }
}

export async function saveFollowRecords(records: FollowRecord[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Not saved this time; the next change saves the whole list again.
  }
}
