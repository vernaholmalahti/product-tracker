// What the My list screen shows. Pure functions – tested in myListRows.test.ts.
import { followedProducts, type FollowRecord, hasUpdate } from "./followRecords.ts";
import { type MarketFilter, marketMatchesFilter } from "./marketFilter.ts";
import type { ProductSummary } from "./types.ts";

export type MyListRow = {
  product: ProductSummary; // with only the markets in the chosen filter
  updated: boolean;
};

// Followed products that still exist, newest first. A row shows only the chosen markets,
// but "Updated" looks at ALL markets: a change anywhere is worth knowing about.
export function myListRows(records: FollowRecord[], products: ProductSummary[], filter: MarketFilter): MyListRow[] {
  return followedProducts(records, products).map(({ record, product }) => ({
    product: { ...product, markets: product.markets.filter((market) => marketMatchesFilter(market, filter)) },
    updated: hasUpdate(record, product),
  }));
}

// Rows with no market in the chosen filter, e.g. "1 product has no status in Asia yet".
export function countRowsWithoutStatus(rows: MyListRow[]): number {
  return rows.filter((row) => row.product.markets.length === 0).length;
}

// Followed products whose stages were never stored (followed before My list existed).
// The screen stores today's stages for them, so "Updated" works from now on.
export function productsWithoutSeenStages(records: FollowRecord[], products: ProductSummary[]): ProductSummary[] {
  return followedProducts(records, products)
    .filter(({ record }) => Object.keys(record.lastSeenStages).length === 0)
    .map(({ product }) => product);
}
