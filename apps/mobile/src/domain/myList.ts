// My list use cases: following, unfollowing and keeping the list in sync.
// No React, AsyncStorage or fetch here – the outside world comes in through the three
// small interfaces below, implemented in src/data/. Tested with fakes in myList.test.ts.
// (Imports inside domain/ end in .ts so the tests can run in plain Node.)
import {
  addFollow,
  type FollowRecord,
  markSeen,
  type ProductStages,
  removeFollow,
  syncWithServer,
} from "./followRecords.ts";

// The server records WHICH products this device follows – it needs that to send push notifications.
export type FollowServer = {
  followedSlugs(): Promise<string[]>; // whole-product follows only
  follow(slug: string): Promise<void>;
  unfollow(slug: string): Promise<void>;
};

// The device keeps the details: when each product was followed and which stages the user has seen.
export type FollowRecordStore = {
  load(): Promise<FollowRecord[]>;
  save(records: FollowRecord[]): Promise<void>;
};

// Asks for notification permission and tells the server where to send pushes.
export type PushNotifications = {
  enable(): Promise<void>;
};

type MyListDependencies = {
  server: FollowServer;
  store: FollowRecordStore;
  push: PushNotifications;
  onChange: (records: FollowRecord[]) => void; // e.g. React's setState
  now?: () => Date;
};

export function createMyList({ server, store, push, onChange, now = () => new Date() }: MyListDependencies) {
  let records: FollowRecord[] = [];

  function show(next: FollowRecord[]) {
    records = next;
    onChange(next);
  }

  // Every real change is shown and saved. The pure functions return the same array when
  // nothing changed (e.g. opening a product that was already seen), which skips the save.
  function change(edit: (current: FollowRecord[]) => FollowRecord[]) {
    const next = edit(records);
    if (next === records) return;
    show(next);
    void store.save(next);
  }

  return {
    // The list saved on the device, shown right away (no network needed).
    async loadSaved(): Promise<void> {
      show(await store.load());
    },

    // The server decides which products are followed. Offline: keep the saved list.
    async sync(): Promise<void> {
      try {
        const slugs = await server.followedSlugs();
        change((current) => syncWithServer(current, slugs, now()));
      } catch {
        // server unreachable – try again on the next app start
      }
    },

    // Server first: if it fails, the error reaches the button and nothing changes on the device.
    // Push permission is asked after following – the moment the user understands why.
    async follow(product: ProductStages): Promise<void> {
      await server.follow(product.slug);
      change((current) => addFollow(current, product, now()));
      await push.enable();
    },

    async unfollow(slug: string): Promise<void> {
      await server.unfollow(slug);
      change((current) => removeFollow(current, slug));
    },

    // The user now sees the product's current stages → clears "Updated".
    markSeen(product: ProductStages): void {
      change((current) => markSeen(current, product));
    },
  };
}

export type MyList = ReturnType<typeof createMyList>;
