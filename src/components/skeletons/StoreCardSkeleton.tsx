import { Skeleton } from './Skeleton';

export function StoreCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <Skeleton className="h-28 w-full rounded-none" />
      <div className="p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="-mt-10 h-14 w-14 shrink-0 rounded-2xl border-4 border-white" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-2/3" />
      </div>
    </div>
  );
}
