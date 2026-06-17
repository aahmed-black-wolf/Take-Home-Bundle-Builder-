"use client";

import { useQuery } from "@tanstack/react-query";
import { CATALOG_QUERY_KEY, fetchCatalog } from "@/lib/catalog";
import type { Catalog } from "@/lib/types";

export function useCatalog() {
  return useQuery<Catalog>({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: fetchCatalog,
  });
}
