import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardStatsSkeleton } from '@/components/skeletons/DashboardStatsSkeleton';
import { HomePage } from '@/pages/public/HomePage';

const PlaceholderPage = lazy(() =>
  Promise.resolve({
    default: ({ title }: { title: string }) => (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">
          Módulo reservado y enrutado con carga diferida (lazy loading) para las próximas fases.
        </p>
      </div>
    ),
  }),
);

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
        <Route element={<PublicLayout />}>
          <Route path={APP_ROUTES.HOME} element={<HomePage />} />
          <Route
            path={APP_ROUTES.CART}
            element={<PlaceholderPage title="Carrito Multi-Tienda (Fase 4)" />}
          />
          <Route
            path={APP_ROUTES.LOGIN}
            element={<PlaceholderPage title="Acceso Seguro para Admin y Vendedores (Fase 2)" />}
          />
          <Route
            path={APP_ROUTES.STOREFRONT}
            element={<PlaceholderPage title="Escaparate de Tienda (Fase 4)" />}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
