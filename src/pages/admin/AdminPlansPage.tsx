import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Check,
  CreditCard,
  Edit3,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  X as XIcon,
} from 'lucide-react';
import { CURRENCIES } from '@/constants/marketplace.constants';
import { EmptyState } from '@/components/domain/StatusBadge';
import { DashboardStatsSkeleton } from '@/components/skeletons/DashboardStatsSkeleton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { planFormSchema, type PlanFormValues } from '@/schemas/admin.schema';
import { adminService } from '@/services/admin.service';
import { extractApiError } from '@/services/api.client';
import { useToastStore } from '@/stores/toast.store';
import type { HostingPlan } from '@/types/admin.types';
import type { CurrencyCode } from '@/types/common.types';
import { formatMoney } from '@/utils/currency.util';

export function AdminPlansPage() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<HostingPlan | null>(null);

  const { data: plans, isLoading } = useQuery({
    queryKey: ['admin', 'plans'],
    queryFn: adminService.listPlans,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: '',
      description: '',
      priceAmount: 49,
      currency: 'BOB',
      durationDays: 30,
      maxProducts: 15,
      maxImagesPerProduct: 3,
      allowCustomTheme: false,
      isFeatured: false,
      isActive: true,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: PlanFormValues) => {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        priceCents: Math.round(values.priceAmount * 100),
        currency: values.currency,
        durationDays: values.durationDays,
        maxProducts: values.maxProducts,
        maxImagesPerProduct: values.maxImagesPerProduct,
        allowCustomTheme: values.allowCustomTheme,
        isFeatured: values.isFeatured,
        isActive: values.isActive,
      };
      if (editingPlan) {
        return adminService.updatePlan(editingPlan.id, payload);
      }
      return adminService.createPlan(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      pushToast({
        tone: 'success',
        title: editingPlan ? 'Plan actualizado' : 'Plan creado correctamente',
      });
      setModalOpen(false);
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'No se pudo guardar el plan',
        description: extractApiError(err).message,
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deletePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'plans'] });
      pushToast({ tone: 'success', title: 'Plan eliminado' });
    },
    onError: (err) => {
      pushToast({
        tone: 'error',
        title: 'No se pudo eliminar',
        description: extractApiError(err).message,
      });
    },
  });

  const openCreateModal = () => {
    setEditingPlan(null);
    reset({
      name: '',
      description: '',
      priceAmount: 49,
      currency: 'BOB',
      durationDays: 30,
      maxProducts: 15,
      maxImagesPerProduct: 3,
      allowCustomTheme: false,
      isFeatured: false,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (plan: HostingPlan) => {
    setEditingPlan(plan);
    reset({
      name: plan.name,
      description: plan.description ?? '',
      priceAmount: plan.priceCents / 100,
      currency: plan.currency,
      durationDays: plan.durationDays,
      maxProducts: plan.maxProducts,
      maxImagesPerProduct: plan.maxImagesPerProduct,
      allowCustomTheme: plan.allowCustomTheme,
      isFeatured: plan.isFeatured,
      isActive: plan.isActive,
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Planes de Alojamiento
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Define precio, duración y límites de productos para las pequeñas tiendas.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nuevo plan
        </Button>
      </div>

      {isLoading ? (
        <DashboardStatsSkeleton count={3} />
      ) : !plans || plans.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No hay planes creados"
          description="Crea tu primer plan de alojamiento para poder asignarlo a las tiendas."
          action={<Button onClick={openCreateModal}>Crear primer plan</Button>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                    <p className="text-xs text-slate-400">/{plan.slug}</p>
                  </div>
                  <Badge tone={plan.isActive ? 'success' : 'neutral'}>
                    {plan.isActive ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>

                {plan.description && (
                  <p className="mt-3 text-sm text-slate-600">{plan.description}</p>
                )}

                <div className="mt-5 flex items-baseline gap-1.5 border-y border-slate-100 py-4">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formatMoney(plan.priceCents, plan.currency)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    / {plan.durationDays} días
                  </span>
                </div>

                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Hasta <strong>{plan.maxProducts}</strong> productos activos
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    Hasta <strong>{plan.maxImagesPerProduct}</strong> imágenes por producto
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.allowCustomTheme ? (
                      <Palette className="h-4 w-4 text-blue-600" />
                    ) : (
                      <XIcon className="h-4 w-4 text-slate-400" />
                    )}
                    <span className={plan.allowCustomTheme ? '' : 'text-slate-400'}>
                      Personalización de tema visual
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.isFeatured ? (
                      <Sparkles className="h-4 w-4 text-amber-500" />
                    ) : (
                      <XIcon className="h-4 w-4 text-slate-400" />
                    )}
                    <span className={plan.isFeatured ? '' : 'text-slate-400'}>
                      Destacado en portada
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-500">
                  {plan._count?.currentStores ?? 0} tiendas usando este plan
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => openEditModal(plan)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    Editar
                  </Button>
                  {(plan._count?.currentStores ?? 0) === 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar el plan "${plan.name}"?`)) {
                          deleteMutation.mutate(plan.id);
                        }
                      }}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPlan ? 'Editar Plan de Alojamiento' : 'Crear Nuevo Plan'}
        description="Los cambios no alteran retroactivamente las suscripciones ya vigentes (se guardan como snapshot)."
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <Input
            label="Nombre del plan"
            placeholder="Ej. Plan Emprendedor"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Descripción corta"
            placeholder="Ideal para tiendas que recién comienzan"
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Precio"
              type="number"
              step="0.01"
              min="0"
              error={errors.priceAmount?.message}
              {...register('priceAmount')}
            />

            <Select label="Moneda" error={errors.currency?.message} {...register('currency')}>
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].name}
                </option>
              ))}
            </Select>

            <Input
              label="Duración (días)"
              type="number"
              min="1"
              error={errors.durationDays?.message}
              {...register('durationDays')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Máximo de productos activos"
              type="number"
              min="1"
              error={errors.maxProducts?.message}
              {...register('maxProducts')}
            />

            <Input
              label="Máximo de imágenes por producto"
              type="number"
              min="1"
              max="15"
              error={errors.maxImagesPerProduct?.message}
              {...register('maxImagesPerProduct')}
            />
          </div>

          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded" {...register('allowCustomTheme')} />
              Tema personalizado
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded" {...register('isFeatured')} />
              Destacado en portada
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded" {...register('isActive')} />
              Plan activo
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={saveMutation.isPending}>
              {editingPlan ? 'Guardar cambios' : 'Crear plan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
