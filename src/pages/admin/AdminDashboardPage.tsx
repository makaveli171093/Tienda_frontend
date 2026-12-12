import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  CreditCard,
  History,
  Package,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { DashboardStatsSkeleton } from '@/components/skeletons/DashboardStatsSkeleton';
import { TableSkeleton } from '@/components/skeletons/TableSkeleton';
import { StoreStatusBadge } from '@/components/domain/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminService } from '@/services/admin.service';

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminService.getDashboardSummary,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Resumen del Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitorea vigencias de tiendas, planes activos y auditoría reciente.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/admin/planes">
            <Button variant="outline" size="sm">
              <CreditCard className="h-4 w-4" />
              Gestionar planes
            </Button>
          </Link>
          <Link to="/admin/tiendas">
            <Button size="sm">
              <Store className="h-4 w-4" />
              Gestionar tiendas
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <>
          <DashboardStatsSkeleton count={4} />
          <TableSkeleton rows={4} columns={4} />
        </>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-700">
            No se pudo cargar el resumen administrativo.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-3">
            Reintentar
          </Button>
        </div>
      ) : (
        <>
          {/* KPIs destacados */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Tiendas Activas
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Store className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {data.metrics.activeStores}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                de {data.metrics.totalStores} tiendas registradas
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
                  Por Vencer / Vencidas
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-amber-900">
                {data.metrics.expiringSoonStores + data.metrics.expiredStores}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                {data.metrics.expiringSoonStores} por vencer · {data.metrics.expiredStores} vencidas
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Productos Publicados
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Package className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {data.metrics.totalProducts}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                en {data.metrics.activePlans} planes de alojamiento activos
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Pedidos Totales
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ShoppingBag className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {data.metrics.totalOrders}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data.metrics.suspendedStores} tiendas suspendidas
              </p>
            </div>
          </div>

          {/* Grilla inferior: Alertas de vigencia + Auditoría reciente */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Atención de Vigencias
                </h2>
                <Link
                  to="/admin/tiendas"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Ver todas
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.expiringList.length === 0 ? (
                <p className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                  No hay tiendas próximas a vencer en los siguientes 7 días.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.expiringList.map((store) => (
                    <div key={store.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {store.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {store.owner.fullName} · {store.currentPlan?.name ?? 'Sin plan'}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StoreStatusBadge
                          status={store.effectiveStatus}
                          daysRemaining={store.daysRemaining}
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                          Vence {new Date(store.expiresAt).toLocaleDateString('es-BO')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <History className="h-4 w-4 text-blue-600" />
                  Actividad Reciente
                </h2>
                <Link
                  to="/admin/auditoria"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Historial completo
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.recentAudits.length === 0 ? (
                <p className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                  Aún no hay eventos registrados.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.recentAudits.map((log) => (
                    <div key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge tone="info" className="text-[11px]">
                            {log.action}
                          </Badge>
                          <span className="text-xs font-medium text-slate-500">
                            {log.entityType}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-600">
                          Por: {log.actor?.fullName ?? 'Sistema'}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {new Date(log.createdAt).toLocaleString('es-BO', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
