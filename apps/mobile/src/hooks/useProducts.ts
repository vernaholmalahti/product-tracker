import { getMarkets, getProducts } from "@/data/api/client";
import type { Market, ProductSummary } from "@/domain/types";
import { errorMessage, useAsyncData } from "./useAsyncData";

// Defined outside the hook, so it is the same function on every render (useAsyncData needs that).
// Promise.all runs both requests at the same time instead of one after the other.
const fetchProductsAndMarkets = () => Promise.all([getProducts(), getMarkets()]);

const NOTHING_YET: [ProductSummary[], Market[]] = [[], []];

// All products (with their status per market) and the markets for the filter.
export function useProducts() {
  const { data, loading, error, dataFrom, reload } = useAsyncData(fetchProductsAndMarkets, {
    initialData: NOTHING_YET,
    cacheKey: "products", // browsing works offline with the last list
  });
  const [products, markets] = data;
  return { products, markets, loading, error: errorMessage(error), dataFrom, reload };
}
