import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn.util';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn('skeleton-shimmer rounded-lg', className)} {...props} />;
}
