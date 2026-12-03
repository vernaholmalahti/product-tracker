// "My list" data: what this device follows, and which stages the user has already seen.
// Pure functions only (no AsyncStorage, no network), so they are easy to test: followRecords.test.ts.
// Only `import type` here – types disappear when the code runs, so the tests can run in plain Node.
import type { Stage } from "@/domain/types";

const STAGES: readonly Stage[] = [
  "NOT_SUBMITTED",
  "APPLICATION_SUBMITTED",
  "UNDER_ASSESSMENT",
  "POSITIVE_SAFETY_OPINION",
  "AUTHORISED",
  "ON_MARKET",
  "REJECTED",
  "WITHDRAWN",
];

// marketCode → stage, e.g. { EU: "POSITIVE_SAFETY_OPINION", US: "APPLICATION_SUBMITTED" }
export type StageSnapshot = Record<string, Stage>;

export type FollowRecord = {
  slug: string; // the product's public id in the API and URLs, e.g. "solein"
  followedAt: string; // ISO timestamp
  // Stages per market the last time the user looked at the product.
  // Empty = no baseline yet (e.g. followed before My list existed) → never shown as "Updated".
  lastSeenStages: StageSnapshot;
};

// The least we need from a product: works with both ProductSummary and ProductDetail.
export type ProductStages = {
  slug: string;
  markets: { marketCode: string; currentStage: Stage }[];
};

export function stagesOf(product: ProductStages): StageSnapshot {
  const snapshot: StageSnapshot = {};
  for (const market of product.markets) snapshot[market.marketCode] = market.currentStage;
  return snapshot;
}

// ─── Reading saved data safely ────────────────────────────────────────────────
// Saved data can be missing, from an older app version or broken. Anything that
// doesn't look right is dropped instead of crashing the app.

function isStage(value: unknown): value is Stage {
  return typeof value === "string" && (STAGES as readonly string[]).includes(value);
}

function toStageSnapshot(value: unknown): StageSnapshot {
  if (typeof value !== "object" || value === null) return {};
  const snapshot: StageSnapshot = {};
  for (const [marketCode, stage] of Object.entries(value)) {
    if (isStage(stage)) snapshot[marketCode] = stage;
  }
  return snapshot;
}

function toFollowRecord(value: unknown): FollowRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const { slug, followedAt, lastSeenStages } = value as Record<string, unknown>;
  if (typeof slug !== "string" || slug === "") return null;
  return {
    slug,
    followedAt: typeof followedAt === "string" ? followedAt : new Date(0).toISOString(),
    lastSeenStages: toStageSnapshot(lastSeenStages),
  };
}

export function parseFollowRecords(json: string | null): FollowRecord[] {
  if (!json) return [];
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(toFollowRecord).filter((record): record is FollowRecord => record !== null);
  } catch {
    return []; // not valid JSON
  }
}

// ─── Changing the list (always returns a NEW array – React needs that to notice the change) ──

export function addFollow(records: FollowRecord[], product: ProductStages, now: Date): FollowRecord[] {
  if (records.some((record) => record.slug === product.slug)) return records;
  return [...records, { slug: product.slug, followedAt: now.toISOString(), lastSeenStages: stagesOf(product) }];
}

export function removeFollow(records: FollowRecord[], slug: string): FollowRecord[] {
  return records.filter((record) => record.slug !== slug);
}

// The user has now seen the product's current stages → clears "Updated".
// Returns the SAME array when nothing changes, so opening a product doesn't cause a needless save.
export function markSeen(records: FollowRecord[], product: ProductStages): FollowRecord[] {
  const record = records.find((r) => r.slug === product.slug);
  if (!record) return records; // not followed
  const seen = stagesOf(product);
  if (sameStages(record.lastSeenStages, seen)) return records;
  return records.map((r) => (r === record ? { ...r, lastSeenStages: seen } : r));
}

function sameStages(a: StageSnapshot, b: StageSnapshot): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}

// The server knows WHICH products this device follows (it needs that for push notifications).
// Keep the local details (followedAt, lastSeenStages) for those, add new ones without a baseline,
// and drop local records the server no longer has.
export function syncWithServer(records: FollowRecord[], serverSlugs: string[], now: Date): FollowRecord[] {
  return serverSlugs.map(
    (slug) =>
      records.find((record) => record.slug === slug) ?? {
        slug,
        followedAt: now.toISOString(),
        lastSeenStages: {},
      },
  );
}

// ─── "Updated" badge ──────────────────────────────────────────────────────────

// True when a market's stage differs from what the user last saw, or a new market appeared.
// No baseline yet → false (we can't know what changed).
export function hasUpdate(record: FollowRecord, product: ProductStages): boolean {
  if (Object.keys(record.lastSeenStages).length === 0) return false;
  return product.markets.some((market) => record.lastSeenStages[market.marketCode] !== market.currentStage);
}

// Followed products that still exist, newest follow first. Products that are gone are skipped.
export function followedProducts<P extends ProductStages>(
  records: FollowRecord[],
  products: P[],
): { record: FollowRecord; product: P }[] {
  return [...records]
    .sort((a, b) => b.followedAt.localeCompare(a.followedAt))
    .flatMap((record) => {
      const product = products.find((p) => p.slug === record.slug);
      return product ? [{ record, product }] : [];
    });
}
