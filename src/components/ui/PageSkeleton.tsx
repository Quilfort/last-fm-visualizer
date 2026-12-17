function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-surface motion-reduce:animate-none ${className}`} />;
}

/** Grey blocks in the shape of a page, shown while the scrobbles load. */
export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-48" />
      <Skeleton className="h-96" />
    </div>
  );
}
