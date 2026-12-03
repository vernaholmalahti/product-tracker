// Run: npm test
// Safety net for the refactoring: these describe how product lists, region filtering,
// grouping and dates behave today, so a change in behaviour shows up as a failing test.
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Market, MarketStatus, ProductSummary } from "./types.ts";
import { findBrowseCategory, productsInCategory } from "./categories.ts";
import { formatEventDate } from "./dates.ts";
import { groupByIngredientType, ingredientTypeLabel } from "./ingredientTypes.ts";
import { describeFilter, filterProducts, marketsInRegion, parseMarketFilter, regionLabel } from "./marketFilter.ts";

function status(marketCode: string, marketRegion: MarketStatus["marketRegion"]): MarketStatus {
  return {
    marketCode,
    marketName: marketCode,
    marketRegion,
    currentStage: "APPLICATION_SUBMITTED",
    expectedNext: null,
    lastCheckedAt: "2026-12-03T10:00:00.000Z",
  };
}

function product(slug: string, overrides: Partial<ProductSummary> = {}): ProductSummary {
  return {
    slug,
    name: slug,
    category: "SUPPLEMENT_INGREDIENT",
    ingredientType: "NAD_PRECURSOR",
    company: null,
    shortDescription: "",
    imageUrl: null,
    markets: [],
    ...overrides,
  };
}

const markets: Market[] = [
  { code: "EU", name: "European Union", region: "EUROPE" },
  { code: "UK", name: "United Kingdom", region: "EUROPE" },
  { code: "US", name: "United States", region: "AMERICAS" },
  { code: "SG", name: "Singapore", region: "ASIA" },
];

describe("market filter", () => {
  const solein = product("solein", { markets: [status("EU", "EUROPE"), status("SG", "ASIA"), status("US", "AMERICAS")] });
  const nmn = product("nmn", { markets: [status("US", "AMERICAS")] });

  test("'all' keeps every product and every market", () => {
    assert.deepEqual(filterProducts([solein, nmn], { kind: "all" }), [solein, nmn]);
  });

  test("a region keeps only that region's markets and drops products without any", () => {
    const result = filterProducts([solein, nmn], { kind: "region", region: "EUROPE" });
    assert.deepEqual(result.map((p) => p.slug), ["solein"]);
    assert.deepEqual(result[0]?.markets.map((m) => m.marketCode), ["EU"]);
  });

  test("one market keeps only that market", () => {
    const result = filterProducts([solein, nmn], { kind: "market", region: "AMERICAS", marketCode: "US" });
    assert.deepEqual(result.map((p) => [p.slug, p.markets.map((m) => m.marketCode)]), [["solein", ["US"]], ["nmn", ["US"]]]);
  });

  test("filtering doesn't change the original products", () => {
    filterProducts([solein], { kind: "region", region: "ASIA" });
    assert.equal(solein.markets.length, 3);
  });

  test("labels and descriptions", () => {
    assert.equal(regionLabel("AMERICAS"), "Americas");
    assert.deepEqual(marketsInRegion(markets, "EUROPE").map((m) => m.code), ["EU", "UK"]);
    assert.equal(describeFilter({ kind: "all" }, markets), "any market");
    assert.equal(describeFilter({ kind: "region", region: "ASIA" }, markets), "Asia");
    assert.equal(describeFilter({ kind: "market", region: "EUROPE", marketCode: "UK" }, markets), "United Kingdom");
  });
});

describe("saved market filter", () => {
  test("reads what the app saved before (same JSON as JSON.stringify(filter))", () => {
    assert.deepEqual(parseMarketFilter('{"kind":"all"}'), { kind: "all" });
    assert.deepEqual(parseMarketFilter('{"kind":"region","region":"EUROPE"}'), { kind: "region", region: "EUROPE" });
    assert.deepEqual(parseMarketFilter('{"kind":"market","region":"AMERICAS","marketCode":"US"}'), {
      kind: "market",
      region: "AMERICAS",
      marketCode: "US",
    });
  });

  test("anything else gives null (the screen keeps 'all markets')", () => {
    assert.equal(parseMarketFilter(null), null);
    assert.equal(parseMarketFilter("not json{"), null);
    assert.equal(parseMarketFilter('{"kind":"region","region":"MARS"}'), null);
    assert.equal(parseMarketFilter('{"kind":"market","region":"EUROPE"}'), null); // no marketCode
  });
});

describe("categories", () => {
  test("browse URLs map to categories", () => {
    assert.equal(findBrowseCategory("novel-foods")?.category, "NOVEL_FOOD");
    assert.equal(findBrowseCategory("supplements")?.category, "SUPPLEMENT_INGREDIENT");
    assert.equal(findBrowseCategory("xyz"), undefined);
  });

  test("products are split by category", () => {
    const food = product("solein", { category: "NOVEL_FOOD" });
    const supplement = product("nmn");
    assert.deepEqual(productsInCategory([food, supplement], "NOVEL_FOOD"), [food]);
  });
});

describe("ingredient groups", () => {
  test("groups follow the label order and empty groups are left out", () => {
    const groups = groupByIngredientType([
      product("urolithin-a", { ingredientType: "POLYPHENOL_METABOLITE" }),
      product("nmn"),
      product("akkermansia", { ingredientType: "BACTERIAL_INGREDIENT" }),
      product("nr"),
    ]);
    assert.deepEqual(
      groups.map((g) => [g.title, g.data.map((p) => p.slug)]),
      [
        ["Bacterial ingredients", ["akkermansia"]],
        ["NAD+ precursors", ["nmn", "nr"]],
        ["Polyphenol metabolites", ["urolithin-a"]],
      ],
    );
  });

  test("labels", () => {
    assert.equal(ingredientTypeLabel("MICROBIAL_PROTEIN"), "Microbial protein");
  });
});

describe("event dates", () => {
  test("DAY shows the day, MONTH never invents one", () => {
    assert.equal(formatEventDate("2021-10-29", "DAY"), "29 Oct 2021");
    assert.equal(formatEventDate("2022-09-01", "MONTH"), "Sep 2022");
  });
});
