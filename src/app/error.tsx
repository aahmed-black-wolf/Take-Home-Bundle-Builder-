"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error for debugging instead of failing silently.
    console.error(error);
  }, [error]);

  const resetSavedSystem = () => {
    try {
      window.localStorage.removeItem("wyze-bundle-builder/v1");
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-2 text-sm text-ink-soft">
        We hit an unexpected error while building your system. You can try again, or reset your
        saved system if the problem keeps happening.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-dark active:scale-95"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={resetSavedSystem}
          className="rounded-full border border-line px-6 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-ink-faint"
        >
          Reset saved system
        </button>
      </div>
    </main>
  );
}
