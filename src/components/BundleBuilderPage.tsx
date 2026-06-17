"use client";

import { useEffect, useState } from "react";
import { useCatalog } from "@/hooks/useCatalog";
import { useBundleStore } from "@/store/useBundleStore";
import { Builder } from "./builder/Builder";
import { ReviewPanel } from "./review/ReviewPanel";
import { BuilderSkeleton, ReviewSkeleton } from "./ui/Skeletons";

// Keep the skeleton on screen briefly so the loading state is perceptible even
// when the server-hydrated data and stored selection resolve almost instantly.
const MIN_SKELETON_MS = 650;

export function BundleBuilderPage() {
  const { data: catalog, isError, refetch } = useCatalog();
  const hydrate = useBundleStore((s) => s.hydrate);
  const hydrated = useBundleStore((s) => s.hydrated);
  const [minElapsed, setMinElapsed] = useState(false);

  // Restore the saved system (or seed the design defaults) once the catalog
  // is available on the client. Until then we render skeletons.
  useEffect(() => {
    if (catalog) hydrate(catalog);
  }, [catalog, hydrate]);

  useEffect(() => {
    const t = window.setTimeout(() => setMinElapsed(true), MIN_SKELETON_MS);
    return () => window.clearTimeout(t);
  }, []);

  const ready = Boolean(catalog) && hydrated && minElapsed;

  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6 lg:py-12">
      {isError ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <p className="text-ink">We couldn&apos;t load the bundle catalog.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-8">
          <div className="min-w-0">
            {ready && catalog ? <Builder catalog={catalog} /> : <BuilderSkeleton />}
          </div>
          <div className="min-w-0 xl:sticky xl:top-8 xl:self-start">
            {ready && catalog ? <ReviewPanel catalog={catalog} /> : <ReviewSkeleton />}
          </div>
        </div>
      )}
    </main>
  );
}
