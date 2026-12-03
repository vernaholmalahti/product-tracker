import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { followProduct, getFollows, registerDevice, unfollowProduct } from "@/data/api/client";
import { getDeviceId } from "@/data/deviceId";
import { getPushToken } from "@/data/pushToken";
import {
  addFollow,
  type FollowRecord,
  markSeen as markRecordSeen,
  type ProductStages,
  removeFollow,
  syncWithServer,
} from "@/domain/followRecords";
import { loadFollowRecords, saveFollowRecords } from "@/data/followStore";

type FollowsContextValue = {
  records: FollowRecord[];
  ready: boolean; // false until the saved list has been loaded
  isFollowing: (slug: string) => boolean;
  follow: (product: ProductStages) => Promise<void>;
  unfollow: (slug: string) => Promise<void>;
  markSeen: (product: ProductStages) => void;
};

// Context = a value any component below the Provider can read with useContext,
// without passing it through every screen as props.
const FollowsContext = createContext<FollowsContextValue | null>(null);

// Asks for notification permission and sends the push token to the server.
// Called when the user follows something – the moment they understand why we ask.
// Following still works if they say no; they just won't get push notifications.
async function enablePushNotifications(deviceId: string): Promise<void> {
  const token = await getPushToken();
  if (token) await registerDevice(deviceId, token);
}

// Holds My list for the whole app. The server stays the record of WHICH products are
// followed (push notifications need it); the device keeps the details (followedAt, last seen stages).
export function FollowsProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FollowRecord[]>([]);
  const [ready, setReady] = useState(false);
  // The latest list, readable inside async functions without waiting for a re-render.
  const recordsRef = useRef<FollowRecord[]>([]);

  // One place that changes the list: updates the screen AND saves to the device.
  const update = useCallback((change: (current: FollowRecord[]) => FollowRecord[]) => {
    const next = change(recordsRef.current);
    if (next === recordsRef.current) return; // nothing changed
    recordsRef.current = next;
    setRecords(next);
    void saveFollowRecords(next);
  }, []);

  // On start: show the saved list right away, then sync with the server if it's reachable.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const saved = await loadFollowRecords();
      if (cancelled) return;
      recordsRef.current = saved;
      setRecords(saved);
      setReady(true);
      try {
        const serverFollows = await getFollows(await getDeviceId());
        const serverSlugs = serverFollows.filter((f) => f.marketCode === null).map((f) => f.productSlug);
        if (!cancelled) update((current) => syncWithServer(current, serverSlugs, new Date()));
      } catch {
        // Offline or server down: keep the saved list.
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [update]);

  const follow = useCallback(
    async (product: ProductStages) => {
      const deviceId = await getDeviceId();
      await followProduct(deviceId, product.slug); // server first: if this fails, nothing changes
      update((current) => addFollow(current, product, new Date()));
      await enablePushNotifications(deviceId);
    },
    [update],
  );

  const unfollow = useCallback(
    async (slug: string) => {
      await unfollowProduct(await getDeviceId(), slug);
      update((current) => removeFollow(current, slug));
    },
    [update],
  );

  const markSeen = useCallback(
    (product: ProductStages) => update((current) => markRecordSeen(current, product)),
    [update],
  );

  const isFollowing = useCallback((slug: string) => records.some((r) => r.slug === slug), [records]);

  return (
    <FollowsContext.Provider value={{ records, ready, isFollowing, follow, unfollow, markSeen }}>
      {children}
    </FollowsContext.Provider>
  );
}

export function useFollows(): FollowsContextValue {
  const value = useContext(FollowsContext);
  if (!value) throw new Error("useFollows() must be used inside <FollowsProvider>.");
  return value;
}
