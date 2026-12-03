import { Router } from "express";
import { isDatabaseReachable } from "../data/databaseHealth";

// A Router is a mini-app that groups related routes.
export const healthRoutes = Router();

// GET /health – lets you (and later the hosting platform) check the server
// and its database are alive. 503 = "service unavailable".
healthRoutes.get("/health", async (_req, res) => {
  const databaseOk = await isDatabaseReachable();
  res.status(databaseOk ? 200 : 503).json({
    status: databaseOk ? "ok" : "degraded",
    database: databaseOk ? "ok" : "unreachable",
    time: new Date().toISOString(),
  });
});
