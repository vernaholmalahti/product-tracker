import { Router } from "express";
import { z } from "zod";
import { followProduct, listFollows, unfollowProduct } from "../useCases/follows";

export const followRoutes = Router();

// Body for follow/unfollow. marketCode is optional: left out (null) = all markets.
// The app follows whole products for now; per-market following can use the same route later.
const followBody = z.object({
  deviceId: z.uuid(),
  productSlug: z.string().min(1),
  marketCode: z.string().min(2).nullable().default(null),
});
const FOLLOW_BODY_ERROR = "Body must be { deviceId: <uuid>, productSlug: string, marketCode?: string }";

// POST /follows – follow a product. Calling it twice is harmless.
followRoutes.post("/follows", async (req, res) => {
  const parsed = followBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: FOLLOW_BODY_ERROR });
    return;
  }
  if ((await followProduct(parsed.data)) === "unknown-product") {
    res.status(404).json({ error: `No product with slug "${parsed.data.productSlug}"` });
    return;
  }
  res.status(204).end();
});

// DELETE /follows – unfollow. Also harmless if the follow doesn't exist.
followRoutes.delete("/follows", async (req, res) => {
  const parsed = followBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: FOLLOW_BODY_ERROR });
    return;
  }
  await unfollowProduct(parsed.data);
  res.status(204).end();
});

// GET /devices/:deviceId/follows – what this device follows (product slugs).
followRoutes.get("/devices/:deviceId/follows", async (req, res) => {
  const deviceId = z.uuid().safeParse(req.params.deviceId);
  if (!deviceId.success) {
    res.status(400).json({ error: "deviceId must be a uuid" });
    return;
  }
  res.json(await listFollows(deviceId.data));
});
