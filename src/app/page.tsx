import { QueryClient, dehydrate } from "@tanstack/react-query";
import { CATALOG_QUERY_KEY, getCatalogFromSource } from "@/lib/catalog";
import { Providers } from "./providers";
import { BundleBuilderPage } from "@/components/BundleBuilderPage";

export default async function Home() {
  // Server-side request: prefetch the catalog and hand a dehydrated cache to
  // the client so React Query hydrates instantly (no client refetch on mount).
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: getCatalogFromSource,
  });

  return (
    <Providers dehydratedState={dehydrate(queryClient)}>
      <BundleBuilderPage />
    </Providers>
  );
}
