// Run: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ProductDetailRow } from "../data/productQueries";
import { toProductDetail, toProductSummary } from "./responses";

const row: ProductDetailRow = {
  slug: "solein",
  name: "Solein",
  category: "NOVEL_FOOD",
  ingredientType: "MICROBIAL_PROTEIN",
  company: "Solar Foods",
  shortDescription: "Protein powder",
  imageUrl: null,
  marketStatuses: [
    {
      marketCode: "SG",
      market: { name: "Singapore", region: "ASIA" },
      currentStage: "AUTHORISED",
      expectedNext: null,
      lastCheckedAt: new Date("2026-12-03T10:00:00Z"),
      events: [
        {
          stage: "AUTHORISED",
          eventDate: new Date("2022-09-01T00:00:00Z"),
          eventDatePrecision: "MONTH",
          title: "Approved",
          summary: "",
          sourceUrl: "https://example.com",
          sourceType: "NEWS",
        },
      ],
    },
  ],
};

describe("API responses", () => {
  test("markets are flat: marketName and marketRegion instead of a nested market", () => {
    const [market] = toProductSummary({ ...row, marketStatuses: row.marketStatuses.map(({ events: _events, ...s }) => s) }).markets;
    assert.equal(market?.marketName, "Singapore");
    assert.equal(market?.marketRegion, "ASIA");
    assert.equal("market" in (market ?? {}), false);
  });

  test("event dates are date-only strings, never a time or timezone", () => {
    const [event] = toProductDetail(row).markets[0]!.events;
    assert.equal(event?.eventDate, "2022-09-01");
  });

  test("product fields pass through unchanged", () => {
    const { markets: _markets, ...fields } = toProductDetail(row);
    const { marketStatuses: _statuses, ...expected } = row;
    assert.deepEqual(fields, expected);
  });
});
