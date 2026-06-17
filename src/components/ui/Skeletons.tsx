function Bar({ className = "" }: { className?: string }) {
  return <div className={`shimmer rounded-md ${className}`} />;
}

function CardSkeleton() {
  return (
    <div className="flex gap-4 rounded-card border border-line bg-white p-5">
      <Bar className="h-24 w-24 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-3 py-1">
        <Bar className="h-5 w-2/3" />
        <Bar className="h-3 w-full" />
        <Bar className="h-3 w-1/2" />
        <div className="flex justify-between pt-4">
          <Bar className="h-9 w-28 rounded-lg" />
          <Bar className="h-7 w-16" />
        </div>
      </div>
    </div>
  );
}

export function BuilderSkeleton() {
  return (
    <div>
      <Bar className="mb-6 h-10 w-64" />
      <div className="rounded-3xl border border-line bg-white px-6">
        <div className="border-b border-line py-5">
          <Bar className="h-3 w-20" />
          <Bar className="mt-3 h-7 w-56" />
        </div>
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-panel p-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between border-t border-line py-7">
            <Bar className="h-6 w-48" />
            <Bar className="h-4 w-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewSkeleton() {
  return (
    <div className="rounded-3xl bg-panel p-6">
      <Bar className="h-7 w-52" />
      <Bar className="mt-3 h-3 w-full" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Bar className="h-11 w-11 rounded-lg" />
            <Bar className="h-4 flex-1" />
            <Bar className="h-4 w-12" />
          </div>
        ))}
      </div>
      <Bar className="mt-6 h-12 w-full rounded-full" />
      <Bar className="mt-4 h-12 w-full rounded-full" />
    </div>
  );
}
