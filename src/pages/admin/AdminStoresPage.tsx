import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CalendarClock,
  CreditCard,
  Edit3,
  KeyRound,
  Plus,
  Search,
  Store as StoreIcon,
} from 'lucide-react';
import { CURRENCIES } from '@/constants/marketplace.constants';
import { EmptyState, StoreStatusBadge } from '@/components/domain/StatusBadge';
import { TableSkeleton } from '@/components/skeletons/TableSkeleton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import {
  assignPlanSchema,
  createStoreSchema,
  editStoreSchema,
  type AssignPlanFormValues,
  type CreateStoreFormValues,
  type EditStoreFormValues,
} from '@/schemas/admin.schema';
import { adminService } from '@/services/admin.service';
import { extractApiError } from '@/services/api.client';
import { useToastStore } from '@/stores/toast.store';
import type { AdminStoreItem, StoreStatusFilter } from '@/types/admin.types';
import type { CurrencyCode } from '@/types/common.types';
import { formatMoney } from '@/utils/currency.util';
import { cn } from '@/utils/cn.util';

const STATUS_FILTERS: Array<{ value: StoreStatusFilter; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'ACTIVE', label: 'Activas' },
  { value: 'EXPIRING_SOON', label: 'Por vencer (7d)' },
  { value: 'EXPIRED', label: 'Vencidas' },
  { value: 'SUSPENDED', label: 'Suspendidas' },
  { value: 'DRAFT', label: 'Borrador' },
];

function toDateInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function AdminStoresPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StoreStatusFilter>('ALL');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<AdminStoreItem | null>(null);
  const [planStore, setPlanStore] = useState<AdminStoreItem | null>(null);
  const [resetPwdStore, setResetPwdStore] = useState<AdminStoreItem | null>(null);
  const [tempPassword, setTempPassword] = useState('');

  const { data: storesData, isLoading } = useQuery({
    queryKey: ['admin', 'stores', page, search, statusFilter],
    queryFn: () =>
      adminService.listStores({
        page,
        limit: 15,
        search: search || undefined,
        statusFilter,
      }),
  });

  const { data: plans } = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: adminService.listPlans,
  });

  const activePlans = (plans ?? []).filter((p) => p.isActive);

  // Form Crear Tienda + Vendedor
  const createForm = useForm<CreateStoreFormValues>({
    resolver: zodResolver(createStoreSchema),
    defaultValues: {
      storeName: '',
      slug: '',
      description: '',
      currency: 'BOB',
      whatsappNumber: '',
      address: '',
      status: 'ACTIVE',
      planId: '',
      expiresAt: '',
      notes: '',
      ownerFullName: '',
      ownerEmail: '',
      ownerPassword: '',
      ownerPhone: '',
    },
  });

  // Form Editar Tienda + Vigencia
  const editForm = useForm<EditStoreFormValues>({
    resolver: zodResolver(editStoreSchema),
  });

  // Form Asignar/Renovar Plan
  const assignPlanForm = useForm<AssignPlanFormValues>({
    resolver: zodResolver(assignPlanSchema),
    defaultValues: {
      planId: '',
      extendFromCurrentExpiry: true,
      customExpiresAt: '',
      notes: '',
    },
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
  };

  const createMutation = useMutation({
    mutationFn: (values: CreateStoreFormValues) =>
      adminService.createStore({
        ...values,
        slug: values.slug || undefined,
        description: values.description || undefined,
        whatsappNumber: values.whatsappNumber || undefined,
        address: values.address || undefined,
        expiresAt: values.expiresAt ? new Date(`${values.expiresAt}T23:59:59.000Z`).toISOString() : undefined,
        notes: values.notes || undefined,
        ownerPhone: values.ownerPhone || undefined,
      }),
    onSuccess: () => {
      invalidateAll();
      pushToast({
        tone: 'success',
        title: 'Tienda y vendedor creados',
        description: 'El vendedor deberá cambiar su contraseña temporal en el primer ingreso.',
      });
      setCreateOpen(false);
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'Error al crear la tienda',
        description: extractApiError(err).message,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: EditStoreFormValues }) =>
      adminService.updateStore(id, {
        name: values.name,
        slug: values.slug,
        description: values.description,
        currency: values.currency,
        whatsappNumber: values.whatsappNumber,
        address: values.address,
        status: values.status,
        expiresAt: new Date(`${values.expiresAt}T23:59:59.000Z`).toISOString(),
        ownerFullName: values.ownerFullName,
        ownerIsActive: values.ownerIsActive,
      }),
    onSuccess: () => {
      invalidateAll();
      pushToast({ tone: 'success', title: 'Tienda actualizada correctamente' });
      setEditingStore(null);
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'No se pudo actualizar la tienda',
        description: extractApiError(err).message,
      });
    },
  });

  const assignPlanMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: AssignPlanFormValues }) =>
      adminService.assignPlan(id, {
        planId: values.planId,
        extendFromCurrentExpiry: values.extendFromCurrentExpiry,
        customExpiresAt: values.customExpiresAt
          ? new Date(`${values.customExpiresAt}T23:59:59.000Z`).toISOString()
          : undefined,
        notes: values.notes || undefined,
      }),
    onSuccess: () => {
      invalidateAll();
      pushToast({
        tone: 'success',
        title: 'Plan y vigencia actualizados',
        description: 'La tienda quedó activa con los nuevos límites del plan.',
      });
      setPlanStore(null);
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'Error al asignar plan',
        description: extractApiError(err).message,
      });
    },
  });

  const resetPwdMutation = useMutation({
    mutationFn: ({ id, pwd }: { id: string; pwd: string }) =>
      adminService.resetVendorPassword(id, pwd),
    onSuccess: (res) => {
      pushToast({ tone: 'success', title: 'Contraseña restablecida', description: res.message });
      setResetPwdStore(null);
      setTempPassword('');
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'Error al restablecer contraseña',
        description: extractApiError(err).message,
      });
    },
  });

  const openCreateModal = () => {
    createForm.reset({
      storeName: '',
      slug: '',
      description: '',
      currency: 'BOB',
      whatsappNumber: '',
      address: '',
      status: 'ACTIVE',
      planId: activePlans[0]?.id ?? '',
      expiresAt: '',
      notes: '',
      ownerFullName: '',
      ownerEmail: '',
      ownerPassword: '',
      ownerPhone: '',
    });
    setCreateOpen(true);
  };

  const openEditModal = (store: AdminStoreItem) => {
    setEditingStore(store);
    editForm.reset({
      name: store.name,
      slug: store.slug,
      description: store.description ?? '',
      currency: store.currency,
      whatsappNumber: store.whatsappNumber ?? '',
      address: store.address ?? '',
      status: store.status,
      expiresAt: toDateInputValue(store.expiresAt),
      ownerFullName: store.owner.fullName,
      ownerIsActive: store.owner.isActive,
    });
  };

  const openAssignPlanModal = (store: AdminStoreItem) => {
    setPlanStore(store);
    assignPlanForm.reset({
      planId: store.currentPlan?.id ?? activePlans[0]?.id ?? '',
      extendFromCurrentExpiry: true,
      customExpiresAt: '',
      notes: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Tiendas y Vigencias
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Crea tiendas, controla su fecha de vigencia, asigna planes y administra a sus vendedores.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nueva tienda
        </Button>
      </div>

      {/* Filtros rápidos + Buscador */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setStatusFilter(f.value);
                setPage(1);
              }}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                statusFilter === f.value
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar tienda, slug, vendedor o correo..."
            className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-4 pl-10 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Tabla de Tiendas */}
      {isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : !storesData || storesData.items.length === 0 ? (
        <EmptyState
          icon={<StoreIcon className="h-6 w-6" />}
          title="No hay tiendas para mostrar"
          description="Crea la primera tienda o ajusta los filtros de búsqueda."
          action={<Button onClick={openCreateModal}>Crear primera tienda</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Tienda</th>
                  <th className="px-4 py-3">Vendedor</th>
                  <th className="px-4 py-3">Plan / Cuota</th>
                  <th className="px-4 py-3">Vigencia</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {storesData.items.map((store) => {
                  const limit = store.activeSubscription?.maxProductsSnapshot ?? 0;
                  const used = store._count.products;
                  return (
                    <tr key={store.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{store.name}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono">/tienda/{store.slug}</span>
                          <Badge tone="neutral" className="text-[10px]">
                            {store.currency}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{store.owner.fullName}</p>
                        <p className="text-xs text-slate-500">{store.owner.email}</p>
                        {!store.owner.isActive && (
                          <Badge tone="danger" className="mt-1 text-[10px]">
                            Cuenta inactiva
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">
                          {store.activeSubscription?.planNameSnapshot ??
                            store.currentPlan?.name ??
                            'Sin plan'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {used} / {limit} productos · {store._count.orders} pedidos
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                          <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                          {new Date(store.expiresAt).toLocaleDateString('es-BO')}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {store.daysRemaining > 0
                            ? `${store.daysRemaining} días restantes`
                            : `Venció hace ${Math.abs(store.daysRemaining)} días`}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StoreStatusBadge
                          status={store.effectiveStatus}
                          daysRemaining={store.daysRemaining}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openAssignPlanModal(store)}
                            title="Asignar o renovar plan"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Plan
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(store)}
                            title="Editar tienda y vigencia"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setResetPwdStore(store);
                              setTempPassword('');
                            }}
                            title="Restablecer contraseña del vendedor"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Página {storesData.meta.page} de {storesData.meta.totalPages} ({storesData.meta.total}{' '}
              tiendas)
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
                disabled={page >= storesData.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Crear Tienda + Vendedor */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear Nueva Tienda y Cuenta de Vendedor"
        description="Se creará la tienda, la suscripción inicial con los límites del plan y la cuenta de acceso del vendedor."
        size="xl"
      >
        <form
          onSubmit={createForm.handleSubmit((v) => createMutation.mutate(v))}
          className="space-y-6"
        >
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-blue-600 uppercase">
              1. Datos de la Tienda
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nombre de la tienda"
                placeholder="Ej. Cafetería Andina"
                error={createForm.formState.errors.storeName?.message}
                {...createForm.register('storeName')}
              />
              <Input
                label="Slug URL (opcional)"
                placeholder="cafeteria-andina"
                hint="Si lo dejas vacío se genera automáticamente."
                error={createForm.formState.errors.slug?.message}
                {...createForm.register('slug')}
              />
              <Select
                label="Moneda de la tienda"
                error={createForm.formState.errors.currency?.message}
                {...createForm.register('currency')}
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].name}
                  </option>
                ))}
              </Select>
              <Input
                label="WhatsApp de pedidos (opcional)"
                placeholder="71234567"
                error={createForm.formState.errors.whatsappNumber?.message}
                {...createForm.register('whatsappNumber')}
              />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-blue-600 uppercase">
              2. Plan de Alojamiento y Vigencia
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Plan inicial"
                error={createForm.formState.errors.planId?.message}
                {...createForm.register('planId')}
              >
                <option value="">Selecciona un plan...</option>
                {activePlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatMoney(p.priceCents, p.currency)} / {p.durationDays}d (máx.{' '}
                    {p.maxProducts} prod.)
                  </option>
                ))}
              </Select>
              <Input
                label="Vencimiento personalizado (opcional)"
                type="date"
                hint="Vacío = se calcula automáticamente según los días del plan."
                error={createForm.formState.errors.expiresAt?.message}
                {...createForm.register('expiresAt')}
              />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-blue-600 uppercase">
              3. Cuenta del Vendedor Propietario
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nombre completo del vendedor"
                placeholder="María López"
                error={createForm.formState.errors.ownerFullName?.message}
                {...createForm.register('ownerFullName')}
              />
              <Input
                label="Correo de acceso"
                type="email"
                placeholder="maria@tienda.bo"
                error={createForm.formState.errors.ownerEmail?.message}
                {...createForm.register('ownerEmail')}
              />
              <Input
                label="Contraseña temporal inicial"
                type="password"
                hint="Mín. 8 caracteres, mayúscula, minúscula y número."
                error={createForm.formState.errors.ownerPassword?.message}
                {...createForm.register('ownerPassword')}
              />
              <Input
                label="Celular del vendedor (opcional)"
                placeholder="71234567"
                error={createForm.formState.errors.ownerPhone?.message}
                {...createForm.register('ownerPhone')}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Crear tienda y vendedor
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Editar Tienda y Vigencia */}
      <Modal
        open={Boolean(editingStore)}
        onClose={() => setEditingStore(null)}
        title={`Editar tienda: ${editingStore?.name ?? ''}`}
        description="Modifica cualquier dato de la tienda, su estado o su fecha exacta de vigencia."
      >
        {editingStore && (
          <form
            onSubmit={editForm.handleSubmit((values) =>
              updateMutation.mutate({ id: editingStore.id, values }),
            )}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nombre"
                error={editForm.formState.errors.name?.message}
                {...editForm.register('name')}
              />
              <Input
                label="Slug URL"
                error={editForm.formState.errors.slug?.message}
                {...editForm.register('slug')}
              />
              <Select
                label="Estado de la tienda"
                error={editForm.formState.errors.status?.message}
                {...editForm.register('status')}
              >
                <option value="ACTIVE">Activa</option>
                <option value="EXPIRED">Expirada</option>
                <option value="SUSPENDED">Suspendida</option>
                <option value="DRAFT">Borrador</option>
              </Select>
              <Input
                label="Fecha de vencimiento (Vigencia)"
                type="date"
                error={editForm.formState.errors.expiresAt?.message}
                {...editForm.register('expiresAt')}
              />
              <Select
                label="Moneda"
                error={editForm.formState.errors.currency?.message}
                {...editForm.register('currency')}
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCIES[code].name}
                  </option>
                ))}
              </Select>
              <Input
                label="WhatsApp"
                error={editForm.formState.errors.whatsappNumber?.message}
                {...editForm.register('whatsappNumber')}
              />
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <Input
                label="Nombre del vendedor"
                error={editForm.formState.errors.ownerFullName?.message}
                {...editForm.register('ownerFullName')}
              />
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded"
                    {...editForm.register('ownerIsActive')}
                  />
                  Cuenta del vendedor habilitada
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingStore(null)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={updateMutation.isPending}>
                Guardar cambios
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal 3: Asignar / Mejorar / Renovar Plan */}
      <Modal
        open={Boolean(planStore)}
        onClose={() => setPlanStore(null)}
        title={`Asignar o renovar plan: ${planStore?.name ?? ''}`}
        description="Se guardará un snapshot inmutable de los límites del plan y la tienda quedará activa."
        size="md"
      >
        {planStore && (
          <form
            onSubmit={assignPlanForm.handleSubmit((values) =>
              assignPlanMutation.mutate({ id: planStore.id, values }),
            )}
            className="space-y-4"
          >
            <Select
              label="Plan de alojamiento"
              error={assignPlanForm.formState.errors.planId?.message}
              {...assignPlanForm.register('planId')}
            >
              {activePlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatMoney(p.priceCents, p.currency)} / {p.durationDays}d (máx.{' '}
                  {p.maxProducts} prod.)
                </option>
              ))}
            </Select>

            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded"
                {...assignPlanForm.register('extendFromCurrentExpiry')}
              />
              Sumar días a la vigencia actual si aún no venció
            </label>

            <Input
              label="O definir vencimiento manual exacto (opcional)"
              type="date"
              {...assignPlanForm.register('customExpiresAt')}
            />

            <Input
              label="Nota administrativa (opcional)"
              placeholder="Ej. Pago recibido por QR / transferencia"
              {...assignPlanForm.register('notes')}
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={() => setPlanStore(null)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={assignPlanMutation.isPending}>
                Confirmar asignación
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal 4: Restablecer contraseña del vendedor */}
      <Modal
        open={Boolean(resetPwdStore)}
        onClose={() => setResetPwdStore(null)}
        title="Restablecer contraseña temporal"
        description={`Se cerrarán las sesiones activas de ${resetPwdStore?.owner.email ?? ''} y se le pedirá crear una contraseña nueva al ingresar.`}
        size="md"
      >
        {resetPwdStore && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resetPwdMutation.mutate({ id: resetPwdStore.id, pwd: tempPassword });
            }}
            className="space-y-4"
          >
            <Input
              label="Nueva contraseña temporal"
              type="password"
              value={tempPassword}
              onChange={(e) => setTempPassword(e.target.value)}
              hint="Mín. 8 caracteres, incluyendo mayúscula, minúscula y número."
              required
            />
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={() => setResetPwdStore(null)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={resetPwdMutation.isPending}>
                Restablecer contraseña
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
