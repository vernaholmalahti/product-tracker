import { useCallback } from "react";
import { ApiError, getProduct } from "@/data/api/client";
import type { ProductDetail } from "@/domain/types";
import { errorMessage, useAsyncData } from "./useAsyncData";

// One product with its timelines.
export function useProduct(slug: string) {
  // [slug] = a new fetch function when the slug changes, which loads the new product.
  const fetchProduct = useCallback(() => getProduct(slug), [slug]);
  const { data: product, loading, error, dataFrom, reload } = useAsyncData<ProductDetail | null>(fetchProduct, {
    initialData: null,
    cacheKey: `product:${slug}`, // product pages opened before also work offline
  });
  const notFound = error instanceof ApiError && error.status === 404; // retrying won't help
  return { product, loading, error: errorMessage(error), notFound, dataFrom, reload };
}
