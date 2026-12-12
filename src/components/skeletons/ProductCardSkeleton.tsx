import { Skeleton } from './Skeleton';

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="mt-3 space-y-2.5 px-1">
        <Skeleton className="h-3.5 w-24 rounded-full" />
        <Skeleton className="h-5 w-4/5" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
