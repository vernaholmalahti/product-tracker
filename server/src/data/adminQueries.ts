import { prisma } from "../db/client";

// Updates waiting for review, oldest first, with the product and market they belong to.
export function findPendingUpdates() {
  return prisma.pendingUpdate.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      productMarketStatus: {
        select: {
          currentStage: true,
          marketCode: true,
          market: { select: { name: true } },
          product: { select: { slug: true, name: true, category: true } },
        },
      },
    },
  });
}

// The latest worker runs, newest first.
export function findRecentUpdateRuns(limit: number) {
  return prisma.updateRun.findMany({ orderBy: { startedAt: "desc" }, take: limit });
}

export type PendingUpdateRow = Awaited<ReturnType<typeof findPendingUpdates>>[number];
