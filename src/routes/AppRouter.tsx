import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardStatsSkeleton } from '@/components/skeletons/DashboardStatsSkeleton';
import { HomePage } from '@/pages/public/HomePage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const ChangePasswordPage = lazy(() =>
  import('@/pages/auth/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminPlansPage = lazy(() =>
  import('@/pages/admin/AdminPlansPage').then((m) => ({ default: m.AdminPlansPage })),
);
const AdminStoresPage = lazy(() =>
  import('@/pages/admin/AdminStoresPage').then((m) => ({ default: m.AdminStoresPage })),
);
const AdminAuditPage = lazy(() =>
  import('@/pages/admin/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage })),
);

function PlaceholderModule({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardStatsSkeleton />
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Rutas públicas */}
        <Route element={<PublicLayout />}>
          <Route path={APP_ROUTES.HOME} element={<HomePage />} />
          <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />
          <Route
            path={APP_ROUTES.CART}
            element={
              <PlaceholderModule
                title="Carrito Multi-Tienda"
                subtitle="Se habilitará en Fase 4 con pedido rápido sin cuenta y envío por WhatsApp."
              />
            }
          />
          <Route
            path={APP_ROUTES.STOREFRONT}
            element={
              <PlaceholderModule
                title="Escaparate de Tienda"
                subtitle="Se habilitará en Fase 4 con tema dinámico seguro por tienda."
              />
            }
          />
        </Route>

        {/* Cambio de contraseña obligatorio / voluntario */}
        <Route element={<ProtectedRoute allowPasswordChangeOnly />}>
          <Route path={APP_ROUTES.CHANGE_PASSWORD} element={<ChangePasswordPage />} />
        </Route>

        {/* Panel Super Administrador */}
        <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="tiendas" element={<AdminStoresPage />} />
            <Route path="planes" element={<AdminPlansPage />} />
            <Route path="auditoria" element={<AdminAuditPage />} />
          </Route>
        </Route>

        {/* Panel Vendedor (base protegida para Fase 3) */}
        <Route element={<ProtectedRoute allowedRoles={['VENDOR']} />}>
          <Route element={<PublicLayout />}>
            <Route
              path="/vendedor/*"
              element={
                <PlaceholderModule
                  title="Panel del Vendedor"
                  subtitle="Tu sesión está verificada. En la Fase 3 activaremos la gestión de tu tienda, estilo y productos."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={APP_ROUTES.HOME} replace />} />
      </Routes>
    </Suspense>
  );
}
