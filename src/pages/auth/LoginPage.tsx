import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, ShieldCheck, Store } from 'lucide-react';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { loginSchema, type LoginFormValues } from '@/schemas/auth.schema';
import { extractApiError } from '@/services/api.client';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { useToastStore } from '@/stores/toast.store';

export function LoginPage() {
  const { user, setSession } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (user) {
    if (user.mustChangePassword) {
      return <Navigate to={APP_ROUTES.CHANGE_PASSWORD} replace />;
    }
    return (
      <Navigate
        to={user.role === 'SUPER_ADMIN' ? APP_ROUTES.ADMIN_DASHBOARD : APP_ROUTES.VENDOR_DASHBOARD}
        replace
      />
    );
  }

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await authService.login(values);
      setSession(response.accessToken, response.user);
      pushToast({
        tone: 'success',
        title: `Bienvenido, ${response.user.fullName}`,
      });

      if (response.user.mustChangePassword) {
        navigate(APP_ROUTES.CHANGE_PASSWORD, { replace: true });
      } else if (response.user.role === 'SUPER_ADMIN') {
        navigate(APP_ROUTES.ADMIN_DASHBOARD, { replace: true });
      } else {
        navigate(APP_ROUTES.VENDOR_DASHBOARD, { replace: true });
      }
    } catch (error) {
      setServerError(extractApiError(error).message);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Acceso para Tiendas</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Inicia sesión como Vendedor o Administrador del Marketplace.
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
            label="Correo electrónico"
            type="email"
            placeholder="ejemplo@mitienda.bo"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" size="lg" isLoading={isSubmitting} className="mt-2 w-full">
            <Lock className="h-4 w-4" />
            Iniciar sesión
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center">
          <p className="text-xs text-slate-500">
            ¿Quieres abrir tu tienda aquí? Contacta al administrador para activar tu plan.
          </p>
          <Link
            to={APP_ROUTES.HOME}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <Store className="h-3.5 w-3.5" />
            Volver al catálogo público
          </Link>
        </div>
      </div>
    </div>
  );
}
