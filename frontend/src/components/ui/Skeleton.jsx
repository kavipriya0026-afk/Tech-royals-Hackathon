export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`rounded-md skeleton-shimmer ${className}`} aria-hidden="true" />;
}

export function CardSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-card border border-slate-200 bg-white p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-20 rounded-pill" />
          </div>
          <Skeleton className="h-4 w-3/4" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-6 w-16 rounded-pill" />
            <Skeleton className="h-6 w-14 rounded-pill" />
          </div>
          <Skeleton className="h-9 w-full rounded-control mt-2" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="rounded-card border border-slate-200 bg-white p-4 shadow-card space-y-3">
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
