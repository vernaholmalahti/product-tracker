// Run: npm test  (Node's built-in test runner; Node 24 runs TypeScript directly)
// The app's own code runs in React Native, not Node, so Node's types are asked for only here.
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  addFollow,
  followedProducts,
  hasUpdate,
  markSeen,
  parseFollowRecords,
  removeFollow,
  syncWithServer,
  type FollowRecord,
  type ProductStages,
} from "./followRecords.ts";

const now = new Date("2026-12-03T12:00:00Z");
const solein: ProductStages = {
  slug: "solein",
  markets: [
    { marketCode: "EU", currentStage: "POSITIVE_SAFETY_OPINION" },
    { marketCode: "US", currentStage: "APPLICATION_SUBMITTED" },
  ],
};
const withStage = (product: ProductStages, marketCode: string, stage: ProductStages["markets"][number]["currentStage"]) => ({
  ...product,
  markets: product.markets.map((m) => (m.marketCode === marketCode ? { ...m, currentStage: stage } : m)),
});

describe("follow and unfollow", () => {
  test("following saves the slug, time and current stages", () => {
    const [record] = addFollow([], solein, now);
    assert.deepEqual(record, {
      slug: "solein",
      followedAt: "2026-12-03T12:00:00.000Z",
      lastSeenStages: { EU: "POSITIVE_SAFETY_OPINION", US: "APPLICATION_SUBMITTED" },
    });
  });

  test("following twice keeps one record; unfollowing removes it", () => {
    const once = addFollow([], solein, now);
    assert.equal(addFollow(once, solein, now), once);
    assert.deepEqual(removeFollow(once, "solein"), []);
  });
});

describe("Updated badge", () => {
  const records = addFollow([], solein, now);
  const record = records[0]!;

  test("no badge while the stages are the same", () => {
    assert.equal(hasUpdate(record, solein), false);
  });

  test("badge when a market's stage changed", () => {
    assert.equal(hasUpdate(record, withStage(solein, "EU", "AUTHORISED")), true);
  });

  test("badge when a new market appeared", () => {
    const withUk = { ...solein, markets: [...solein.markets, { marketCode: "UK", currentStage: "APPLICATION_SUBMITTED" as const }] };
    assert.equal(hasUpdate(record, withUk), true);
  });

  test("opening the product (markSeen) clears the badge", () => {
    const changed = withStage(solein, "EU", "AUTHORISED");
    const [seen] = markSeen(records, changed);
    assert.equal(hasUpdate(seen!, changed), false);
  });

  test("markSeen changes nothing when already up to date or not followed", () => {
    assert.equal(markSeen(records, solein), records);
    assert.equal(markSeen(records, { slug: "nmn", markets: [] }), records);
  });

  test("no baseline yet → no badge", () => {
    const noBaseline: FollowRecord = { slug: "solein", followedAt: now.toISOString(), lastSeenStages: {} };
    assert.equal(hasUpdate(noBaseline, withStage(solein, "EU", "AUTHORISED")), false);
  });
});

describe("My list contents", () => {
  test("products that no longer exist are skipped; newest follow first", () => {
    const records: FollowRecord[] = [
      { slug: "solein", followedAt: "2026-12-01T00:00:00Z", lastSeenStages: {} },
      { slug: "removed-product", followedAt: "2026-12-02T00:00:00Z", lastSeenStages: {} },
      { slug: "nmn", followedAt: "2026-12-03T00:00:00Z", lastSeenStages: {} },
    ];
    const nmn: ProductStages = { slug: "nmn", markets: [] };
    const list = followedProducts(records, [solein, nmn]);
    assert.deepEqual(list.map((row) => row.product.slug), ["nmn", "solein"]);
  });

  test("the server decides which products are followed; local details are kept", () => {
    const local = addFollow([], solein, now);
    const synced = syncWithServer(local, ["solein", "nmn"], now);
    assert.equal(synced[0], local[0]); // Solein kept as it was
    assert.deepEqual(synced[1], { slug: "nmn", followedAt: now.toISOString(), lastSeenStages: {} });
    assert.deepEqual(syncWithServer(local, [], now), []); // unfollowed elsewhere → removed
  });
});

describe("reading saved data", () => {
  test("missing or broken data gives an empty list instead of crashing", () => {
    assert.deepEqual(parseFollowRecords(null), []);
    assert.deepEqual(parseFollowRecords("not json{"), []);
    assert.deepEqual(parseFollowRecords('{"slug":"solein"}'), []); // not a list
  });

  test("bad entries and unknown stages are dropped, good ones kept", () => {
    const json = JSON.stringify([
      { slug: "solein", followedAt: "2026-12-01T00:00:00Z", lastSeenStages: { EU: "AUTHORISED", US: "MADE_UP" } },
      { followedAt: "2026-12-01T00:00:00Z" }, // no slug
      42,
    ]);
    assert.deepEqual(parseFollowRecords(json), [
      { slug: "solein", followedAt: "2026-12-01T00:00:00Z", lastSeenStages: { EU: "AUTHORISED" } },
    ]);
  });
});
