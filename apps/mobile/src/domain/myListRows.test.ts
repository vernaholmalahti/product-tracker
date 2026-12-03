// Run: npm test
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { FollowRecord } from "./followRecords.ts";
import { countRowsWithoutStatus, myListRows, productsWithoutSeenStages } from "./myListRows.ts";
import type { MarketStatus, ProductSummary } from "./types.ts";

function status(marketCode: string, marketRegion: MarketStatus["marketRegion"], currentStage: MarketStatus["currentStage"]): MarketStatus {
  return { marketCode, marketName: marketCode, marketRegion, currentStage, expectedNext: null, lastCheckedAt: "2026-12-03T10:00:00.000Z" };
}

const solein: ProductSummary = {
  slug: "solein",
  name: "Solein",
  category: "NOVEL_FOOD",
  ingredientType: "MICROBIAL_PROTEIN",
  company: "Solar Foods",
  shortDescription: "",
  imageUrl: null,
  markets: [status("EU", "EUROPE", "AUTHORISED"), status("SG", "ASIA", "AUTHORISED")],
};

const seenBeforeEuChange: FollowRecord = {
  slug: "solein",
  followedAt: "2026-12-01T00:00:00.000Z",
  lastSeenStages: { EU: "POSITIVE_SAFETY_OPINION", SG: "AUTHORISED" },
};

describe("My list rows", () => {
  test("a row shows only the chosen markets", () => {
    const [row] = myListRows([seenBeforeEuChange], [solein], { kind: "region", region: "ASIA" });
    assert.deepEqual(row?.product.markets.map((m) => m.marketCode), ["SG"]);
  });

  test("'Updated' looks at all markets, also ones the filter hides", () => {
    const [row] = myListRows([seenBeforeEuChange], [solein], { kind: "region", region: "ASIA" });
    assert.equal(row?.updated, true); // the EU changed, though only Asia is shown
  });

  test("a product with no market in the filter is counted", () => {
    const rows = myListRows([seenBeforeEuChange], [solein], { kind: "region", region: "AMERICAS" });
    assert.equal(rows.length, 1);
    assert.equal(countRowsWithoutStatus(rows), 1);
  });

  test("products removed from Ripe are skipped", () => {
    const gone: FollowRecord = { slug: "gone", followedAt: "2026-12-02T00:00:00.000Z", lastSeenStages: {} };
    assert.deepEqual(myListRows([seenBeforeEuChange, gone], [solein], { kind: "all" }).map((r) => r.product.slug), ["solein"]);
  });

  test("follows without stored stages are found, others not", () => {
    const noStages: FollowRecord = { ...seenBeforeEuChange, lastSeenStages: {} };
    assert.deepEqual(productsWithoutSeenStages([noStages], [solein]), [solein]);
    assert.deepEqual(productsWithoutSeenStages([seenBeforeEuChange], [solein]), []);
  });
});
