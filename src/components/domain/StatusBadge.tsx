import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/Badge';
import type { StoreStatus } from '@/types/common.types';

export function StoreStatusBadge({
  status,
  daysRemaining,
}: {
  status: StoreStatus;
  daysRemaining?: number;
}) {
  if (status === 'SUSPENDED') {
    return <Badge tone="danger">Suspendida</Badge>;
  }
  if (status === 'EXPIRED' || (status === 'ACTIVE' && daysRemaining !== undefined && daysRemaining <= 0)) {
    return <Badge tone="danger">Vigencia vencida</Badge>;
  }
  if (status === 'DRAFT') {
    return <Badge tone="neutral">Borrador</Badge>;
  }
  if (daysRemaining !== undefined && daysRemaining <= 7) {
    return <Badge tone="warning">Por vencer ({daysRemaining}d)</Badge>;
  }
  return <Badge tone="success">Activa</Badge>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
