// Turns database rows into the JSON the app expects. Pure functions: tested in responses.test.ts.
// The API's field names are a contract with the app (apps/mobile/src/domain/types.ts) – keep them stable.
import type { PendingUpdateRow } from "../data/adminQueries";
import type { ProductDetailRow, ProductListRow } from "../data/productQueries";
import { toDateString } from "../domain/dates";

// The database nests the market ({ market: { name, region } }); the app wants it flat on each status.
function flattenMarket<Status extends { market: { name: string; region: unknown } }>({ market, ...status }: Status) {
  return { ...status, marketName: market.name, marketRegion: market.region };
}

export function toProductSummary({ marketStatuses, ...product }: ProductListRow) {
  return { ...product, markets: marketStatuses.map(flattenMarket) };
}

export function toProductDetail({ marketStatuses, ...product }: ProductDetailRow) {
  return {
    ...product,
    markets: marketStatuses.map(({ events, ...status }) => ({
      ...flattenMarket(status),
      events: events.map((event) => ({ ...event, eventDate: toDateString(event.eventDate) })),
    })),
  };
}

// One pending update for the admin page (apps/mobile/src/domain/types.ts → PendingUpdate).
export function toPendingUpdate({ productMarketStatus: status, ...update }: PendingUpdateRow) {
  return {
    id: update.id,
    product: status.product,
    marketCode: status.marketCode,
    marketName: status.market.name,
    currentStage: status.currentStage,
    proposedStage: update.proposedStage,
    eventDate: update.eventDate ? toDateString(update.eventDate) : null,
    eventDatePrecision: update.eventDatePrecision,
    title: update.title,
    summary: update.summary,
    sourceUrl: update.sourceUrl,
    sourceType: update.sourceType,
    evidenceQuote: update.evidenceQuote,
    checkNotes: update.checkNotes, // why it was not auto-published
    confidence: update.confidence,
    origin: update.origin,
    createdAt: update.createdAt,
  };
}
