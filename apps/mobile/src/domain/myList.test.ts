// Run: npm test – the My list use cases with fake server, storage and push.
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { FollowRecord, ProductStages } from "./followRecords.ts";
import { createMyList, type FollowServer } from "./myList.ts";

const now = new Date("2026-12-03T12:00:00Z");
const solein: ProductStages = { slug: "solein", markets: [{ marketCode: "EU", currentStage: "POSITIVE_SAFETY_OPINION" }] };
const savedSolein: FollowRecord = {
  slug: "solein",
  followedAt: "2026-12-01T00:00:00.000Z",
  lastSeenStages: { EU: "POSITIVE_SAFETY_OPINION" },
};

// Records every call, so the tests can check what happened and in which order.
function setup({ saved = [] as FollowRecord[], serverSlugs = [] as string[], serverFails = false } = {}) {
  const calls: string[] = [];
  let shown: FollowRecord[] = [];
  const saves: FollowRecord[][] = [];
  const server: FollowServer = {
    followedSlugs: async () => {
      if (serverFails) throw new Error("offline");
      return serverSlugs;
    },
    follow: async (slug) => {
      if (serverFails) throw new Error("offline");
      calls.push(`server.follow ${slug}`);
    },
    unfollow: async (slug) => {
      calls.push(`server.unfollow ${slug}`);
    },
  };
  const myList = createMyList({
    server,
    store: {
      load: async () => saved,
      save: async (records) => {
        saves.push(records);
      },
    },
    push: {
      enable: async () => {
        calls.push("push.enable");
      },
    },
    onChange: (records) => {
      shown = records;
    },
    now: () => now,
  });
  return { myList, calls, saves, shown: () => shown };
}

describe("My list use cases", () => {
  test("loadSaved shows the saved list without saving it again", async () => {
    const { myList, saves, shown } = setup({ saved: [savedSolein] });
    await myList.loadSaved();
    assert.deepEqual(shown(), [savedSolein]);
    assert.equal(saves.length, 0);
  });

  test("follow: server first, then saved on the device, then push permission", async () => {
    const { myList, calls, saves, shown } = setup();
    await myList.follow(solein);
    assert.deepEqual(calls, ["server.follow solein", "push.enable"]);
    assert.deepEqual(shown().map((r) => r.slug), ["solein"]);
    assert.equal(saves.length, 1);
  });

  test("follow: if the server fails, nothing changes and the error reaches the caller", async () => {
    const { myList, calls, saves, shown } = setup({ serverFails: true });
    await assert.rejects(myList.follow(solein), /offline/);
    assert.deepEqual(shown(), []);
    assert.equal(saves.length, 0);
    assert.deepEqual(calls, []); // no push permission asked
  });

  test("unfollow removes the product and saves", async () => {
    const { myList, saves, shown } = setup({ saved: [savedSolein] });
    await myList.loadSaved();
    await myList.unfollow("solein");
    assert.deepEqual(shown(), []);
    assert.deepEqual(saves, [[]]);
  });

  test("sync: the server decides which products are followed", async () => {
    const { myList, shown } = setup({ saved: [savedSolein], serverSlugs: ["solein", "nmn"] });
    await myList.loadSaved();
    await myList.sync();
    assert.deepEqual(shown().map((r) => r.slug), ["solein", "nmn"]);
    assert.equal(shown()[0], savedSolein); // local details kept
  });

  test("sync: offline keeps the saved list", async () => {
    const { myList, saves, shown } = setup({ saved: [savedSolein], serverFails: true });
    await myList.loadSaved();
    await myList.sync();
    assert.deepEqual(shown(), [savedSolein]);
    assert.equal(saves.length, 0);
  });

  test("markSeen with unchanged stages doesn't save", async () => {
    const { myList, saves } = setup({ saved: [savedSolein] });
    await myList.loadSaved();
    myList.markSeen(solein);
    assert.equal(saves.length, 0);
  });
});
