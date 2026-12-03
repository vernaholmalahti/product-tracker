import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { followRecordStore } from "@/data/followStore";
import { followServer } from "@/data/followServer";
import { pushNotifications } from "@/data/pushToken";
import type { FollowRecord, ProductStages } from "@/domain/followRecords";
import { createMyList } from "@/domain/myList";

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

// Makes My list available to every screen as React state. The rules (server first,
// what is saved on the device, syncing) live in domain/myList.ts.
export function FollowsProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FollowRecord[]>([]);
  const [ready, setReady] = useState(false); // false until the saved list has been loaded

  // One My list for the whole app, created once. It calls setRecords whenever the list changes.
  const [myList] = useState(() =>
    createMyList({ server: followServer, store: followRecordStore, push: pushNotifications, onChange: setRecords }),
  );

  // On start: show the saved list right away, then sync with the server if it's reachable.
  useEffect(() => {
    void myList.loadSaved().then(() => {
      setReady(true);
      return myList.sync();
    });
  }, [myList]);

  const isFollowing = useCallback((slug: string) => records.some((r) => r.slug === slug), [records]);

  const value: FollowsContextValue = {
    records,
    ready,
    isFollowing,
    follow: myList.follow,
    unfollow: myList.unfollow,
    markSeen: myList.markSeen,
  };
  return <FollowsContext.Provider value={value}>{children}</FollowsContext.Provider>;
}

export function useFollows(): FollowsContextValue {
  const value = useContext(FollowsContext);
  if (!value) throw new Error("useFollows() must be used inside <FollowsProvider>.");
  return value;
}
