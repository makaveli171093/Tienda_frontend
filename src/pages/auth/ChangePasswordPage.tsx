import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, KeyRound, ShieldAlert } from 'lucide-react';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { changePasswordSchema, type ChangePasswordFormValues } from '@/schemas/auth.schema';
import { extractApiError } from '@/services/api.client';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { useToastStore } from '@/stores/toast.store';

export function ChangePasswordPage() {
  const { user, setSession } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setServerError(null);
    try {
      const response = await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setSession(response.accessToken, response.user);
      pushToast({
        tone: 'success',
        title: 'Contraseña actualizada correctamente',
      });
      navigate(
        response.user.role === 'SUPER_ADMIN'
          ? APP_ROUTES.ADMIN_DASHBOARD
          : APP_ROUTES.VENDOR_DASHBOARD,
        { replace: true },
      );
    } catch (error) {
      setServerError(extractApiError(error).message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Actualiza tu contraseña</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {user?.mustChangePassword
              ? 'Por seguridad, debes cambiar tu contraseña temporal antes de acceder a tu panel.'
              : 'Elige una contraseña segura que solo tú conozcas.'}
          </p>
        </div>

        {serverError && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Contraseña actual / temporal"
            type="password"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <Input
            label="Nueva contraseña"
            type="password"
            hint="Mínimo 8 caracteres, incluyendo mayúscula, minúscula y un número."
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <Input
            label="Confirmar nueva contraseña"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            <KeyRound className="h-4 w-4" />
            Guardar nueva contraseña
          </Button>
        </form>
      </div>
    </div>
  );
}
