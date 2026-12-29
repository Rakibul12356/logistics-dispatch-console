import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import type { UserRole } from '@/features/auth/types/auth.types';
import { ROUTE_PATHS } from './routePaths';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackRoute =
      user.role === 'admin' ? ROUTE_PATHS.ADMIN : ROUTE_PATHS.WORKSPACE;
    return <Navigate to={fallbackRoute} replace />;
  }

  return <Outlet />;
}
