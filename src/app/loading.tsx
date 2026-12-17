function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-surface motion-reduce:animate-none ${className}`} />;
}

/** Shown in the content area (the site header stays) while a page loads its data. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-48" />
      <Skeleton className="h-96" />
    </div>
  );
}
