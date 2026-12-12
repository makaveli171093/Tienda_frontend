import { Link, Outlet } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, ShoppingBag, Store } from 'lucide-react';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';

export function PublicLayout() {
  const appName = import.meta.env.VITE_APP_NAME || 'MercadoLocal';
  const user = useAuthStore((s) => s.user);

  const dashboardHref =
    user?.role === 'SUPER_ADMIN' ? APP_ROUTES.ADMIN_DASHBOARD : APP_ROUTES.VENDOR_DASHBOARD;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to={APP_ROUTES.HOME} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">{appName}</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link to={APP_ROUTES.CART}>
              <Button variant="outline" size="sm">
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Carrito</span>
              </Button>
            </Link>
            {user ? (
              <Link to={dashboardHref}>
                <Button size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{user.role === 'SUPER_ADMIN' ? 'Panel Admin' : 'Mi Tienda'}</span>
                </Button>
              </Link>
            ) : (
              <Link to={APP_ROUTES.LOGIN}>
                <Button variant="secondary" size="sm">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Acceso Tiendas</span>
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {appName}. Plataforma para pequeñas tiendas locales.
          </p>
          <p className="text-xs">Pedidos directos y seguros · Moneda principal BOB</p>
        </div>
      </footer>
    </div>
  );
}
