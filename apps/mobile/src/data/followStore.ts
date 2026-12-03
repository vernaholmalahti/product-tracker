import AsyncStorage from "@react-native-async-storage/async-storage";
import { parseFollowRecords } from "@/domain/followRecords";
import type { FollowRecordStore } from "@/domain/myList";

// The ONLY place that reads or writes My list on the device (FollowRecordStore in domain/myList.ts).
// AsyncStorage = a small key → text store on the phone (localStorage in the web version).
// ".v1" in the key: if the format ever changes, a new key avoids reading old data wrongly.
const STORAGE_KEY = "ripe.follows.v1";

export const followRecordStore: FollowRecordStore = {
  async load() {
    try {
      return parseFollowRecords(await AsyncStorage.getItem(STORAGE_KEY));
    } catch {
      return []; // storage unavailable: start with an empty list rather than crash
    }
  },
  async save(records) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Not saved this time; the next change saves the whole list again.
    }
  },
};
