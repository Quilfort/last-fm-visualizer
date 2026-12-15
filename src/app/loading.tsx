function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-track ${className}`} />;
}

/** Shown in the content area (the sidebar stays) while a page loads its data. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <Skeleton className="h-12 w-64" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}
