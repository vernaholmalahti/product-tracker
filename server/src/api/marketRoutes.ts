import { Router } from "express";
import { findAllMarkets } from "../data/productQueries";

export const marketRoutes = Router();

// GET /markets – all markets with their region, for the app's market filter.
// Includes markets that no product has data for yet (e.g. UK).
marketRoutes.get("/markets", async (_req, res) => {
  res.json(await findAllMarkets());
});
