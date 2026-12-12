import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { History, Search } from 'lucide-react';
import { EmptyState } from '@/components/domain/StatusBadge';
import { TableSkeleton } from '@/components/skeletons/TableSkeleton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminService } from '@/services/admin.service';

export function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'audit-logs', page, search, entityType],
    queryFn: () =>
      adminService.listAuditLogs({
        page,
        limit: 20,
        search: search || undefined,
        entityType: entityType || undefined,
      }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Registro de Auditoría
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Trazabilidad inmutable de todas las acciones administrativas y cambios de seguridad.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por acción, actor o ID..."
            className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <select
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="">Todas las entidades</option>
          <option value="Store">Tiendas</option>
          <option value="HostingPlan">Planes</option>
          <option value="User">Usuarios</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="Sin eventos registrados"
          description="No se encontraron registros de auditoría para los filtros actuales."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Entidad</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString('es-BO')}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="info">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">{log.entityType}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {log.entityId.slice(0, 8)}...
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">
                        {log.actor?.fullName ?? 'Sistema'}
                      </p>
                      <p className="text-xs text-slate-500">{log.actor?.email ?? ''}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {log.ipAddress ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Página {data.meta.page} de {data.meta.totalPages} ({data.meta.total} registros)
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
