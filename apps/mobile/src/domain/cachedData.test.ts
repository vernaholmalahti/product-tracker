// Run: npm test
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseCachedJson, toCachedJson } from "./cachedData.ts";
import { formatSavedAt } from "./dates.ts";

describe("offline copies", () => {
  test("what is saved can be read back, with the time it was saved", () => {
    const json = toCachedJson([{ slug: "solein" }], new Date("2026-12-03T12:20:00Z"));
    assert.deepEqual(parseCachedJson(json), { savedAt: "2026-12-03T12:20:00.000Z", data: [{ slug: "solein" }] });
  });

  test("missing or broken copies give null instead of crashing", () => {
    assert.equal(parseCachedJson(null), null);
    assert.equal(parseCachedJson("not json{"), null);
    assert.equal(parseCachedJson('{"data":[1]}'), null); // no savedAt
    assert.equal(parseCachedJson('{"savedAt":"yesterday","data":[1]}'), null); // not a date
    assert.equal(parseCachedJson('{"savedAt":"2026-12-03T12:20:00Z"}'), null); // no data
  });

  test("the save time is shown in the user's own time zone", () => {
    const local = new Date(2026, 11, 3, 14, 5); // 3 Dec 2026, 14:05 local time
    assert.equal(formatSavedAt(local.toISOString()), "3 Dec, 14:05");
  });
});
