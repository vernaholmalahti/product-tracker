import { prisma } from "../db/client";

// Fields the app gets for every product and every market status.
// "as const" keeps the exact field names, so Prisma knows the shape of the result.
const productFields = {
  slug: true,
  name: true,
  category: true,
  ingredientType: true,
  company: true,
  shortDescription: true,
  imageUrl: true,
} as const;

const marketStatusFields = {
  marketCode: true,
  market: { select: { name: true, region: true } },
  currentStage: true,
  expectedNext: true,
  lastCheckedAt: true,
} as const;

// List view: each product with its current stage per market (no timelines).
export function findAllProducts() {
  return prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      ...productFields,
      marketStatuses: { orderBy: { marketCode: "asc" }, select: marketStatusFields },
    },
  });
}

// Detail view: one product with the full timeline (oldest event first) per market. null if unknown.
export function findProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    select: {
      ...productFields,
      marketStatuses: {
        orderBy: { marketCode: "asc" },
        select: {
          ...marketStatusFields,
          events: {
            orderBy: { eventDate: "asc" },
            select: {
              stage: true,
              eventDate: true,
              eventDatePrecision: true,
              title: true,
              summary: true,
              sourceUrl: true,
              sourceType: true,
            },
          },
        },
      },
    },
  });
}

// All markets with their region, for the app's market filter – also markets without products yet.
export function findAllMarkets() {
  return prisma.market.findMany({
    orderBy: [{ region: "asc" }, { name: "asc" }],
    select: { code: true, name: true, region: true },
  });
}

export type ProductListRow = Awaited<ReturnType<typeof findAllProducts>>[number];
export type ProductDetailRow = NonNullable<Awaited<ReturnType<typeof findProductBySlug>>>;
