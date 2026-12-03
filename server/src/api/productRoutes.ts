import { Router } from "express";
import { findAllProducts, findProductBySlug } from "../data/productQueries";
import { toProductDetail, toProductSummary } from "./responses";

export const productRoutes = Router();

// GET /products – all products with a short status per market.
productRoutes.get("/products", async (_req, res) => {
  const products = await findAllProducts();
  res.json(products.map(toProductSummary));
});

// GET /products/:slug – one product with its timelines. 404 if the slug is unknown.
productRoutes.get("/products/:slug", async (req, res) => {
  const product = await findProductBySlug(req.params.slug);
  if (!product) {
    res.status(404).json({ error: `No product with slug "${req.params.slug}"` });
    return;
  }
  res.json(toProductDetail(product));
});
