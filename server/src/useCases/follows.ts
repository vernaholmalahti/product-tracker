import { prisma } from "../data/client";

// What a device follows: a whole product (marketCode null) or one market of it.
export type FollowInput = {
  deviceId: string;
  productSlug: string;
  marketCode: string | null;
};

async function findProductId(slug: string): Promise<string | null> {
  const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  return product?.id ?? null;
}

// Follows a product. Calling it twice is harmless.
// Returns "unknown-product" instead of throwing, so the route can answer 404.
export async function followProduct(input: FollowInput): Promise<"followed" | "unknown-product"> {
  const productId = await findProductId(input.productSlug);
  if (!productId) return "unknown-product";

  // The device may not be registered yet if the app's start-up registration failed.
  await prisma.device.upsert({ where: { id: input.deviceId }, update: {}, create: { id: input.deviceId } });

  // We check first instead of relying on the database: in PostgreSQL two NULLs count as
  // different values, so @@unique([deviceId, productId, marketCode]) would allow the same
  // "all markets" follow (marketCode = NULL) twice.
  const existing = await prisma.follow.findFirst({
    where: { deviceId: input.deviceId, productId, marketCode: input.marketCode },
  });
  if (!existing) {
    await prisma.follow.create({ data: { deviceId: input.deviceId, productId, marketCode: input.marketCode } });
  }
  return "followed";
}

// Unfollows. Also harmless if the follow (or the product) doesn't exist.
export async function unfollowProduct(input: FollowInput): Promise<void> {
  const productId = await findProductId(input.productSlug);
  if (!productId) return;
  await prisma.follow.deleteMany({
    where: { deviceId: input.deviceId, productId, marketCode: input.marketCode },
  });
}

// What this device follows, as product slugs (the app doesn't know database ids).
export async function listFollows(deviceId: string): Promise<{ productSlug: string; marketCode: string | null }[]> {
  const follows = await prisma.follow.findMany({
    where: { deviceId },
    select: { marketCode: true, product: { select: { slug: true } } },
  });
  return follows.map((follow) => ({ productSlug: follow.product.slug, marketCode: follow.marketCode }));
}
