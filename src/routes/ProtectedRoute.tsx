import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { APP_ROUTES } from '@/constants/marketplace.constants';
import { DashboardStatsSkeleton } from '@/components/skeletons/DashboardStatsSkeleton';
import { useAuthStore } from '@/stores/auth.store';
import type { UserRole } from '@/types/common.types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  allowPasswordChangeOnly?: boolean;
}

export function ProtectedRoute({
  allowedRoles,
  allowPasswordChangeOnly = false,
}: ProtectedRouteProps) {
  const { user, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DashboardStatsSkeleton />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={APP_ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (user.mustChangePassword && !allowPasswordChangeOnly) {
    return <Navigate to={APP_ROUTES.CHANGE_PASSWORD} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'SUPER_ADMIN' ? APP_ROUTES.ADMIN_DASHBOARD : APP_ROUTES.VENDOR_DASHBOARD;
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
