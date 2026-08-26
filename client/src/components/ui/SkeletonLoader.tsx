export function CardSkeleton() {
  return (
    <div className="card p-4 animate-pulse">
      <div className="h-4 w-24 bg-cream-100 rounded mb-3" />
      <div className="h-4 w-full bg-cream-100 rounded mb-2" />
      <div className="h-4 w-2/3 bg-cream-100 rounded mb-3" />
      <div className="h-3 w-1/2 bg-cream-100 rounded" />
    </div>
  );
}

export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
