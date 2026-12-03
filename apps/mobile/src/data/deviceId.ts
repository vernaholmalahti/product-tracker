import AsyncStorage from "@react-native-async-storage/async-storage";
import { getRandomBytes, randomUUID } from "expo-crypto";

const STORAGE_KEY = "ripe.deviceId";

// A random UUID version 4, e.g. "3b241101-e2bb-4255-8caf-4136c566a962".
// Browsers only offer randomUUID() on secure pages (https:// or localhost). Over Tailscale the
// web page is http://100.x.x.x, so there we build the UUID from 16 random bytes ourselves;
// random bytes (getRandomValues) are available on every page.
function createUuid(): string {
  try {
    return randomUUID();
  } catch {
    const bytes = getRandomBytes(16);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4 = "random"
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // standard (RFC 9562) variant
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
}

// The anonymous ID that identifies this phone to our server (no login, no personal data).
// Created once on first start and stored on the device; deleting the app resets it.
export async function getDeviceId(): Promise<string> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved) return saved;

  const created = createUuid();
  await AsyncStorage.setItem(STORAGE_KEY, created);
  return created;
}
