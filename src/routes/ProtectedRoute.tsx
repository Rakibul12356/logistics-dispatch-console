import { Box, CircularProgress } from '@mui/material';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import type { UserRole } from '@/features/auth/types/auth.types';
import { getDefaultRouteForRole } from '@/features/auth/utils/roleMapper';
import { ROUTE_PATHS } from './routePaths';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

function AuthSplash() {
  return (
    <Box className="flex min-h-screen items-center justify-center bg-slate-50">
      <CircularProgress />
    </Box>
  );
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, authInitialized } = useAppSelector((state) => state.auth);

  if (!authInitialized) {
    return <AuthSplash />;
  }

  if (!user) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, authInitialized } = useAppSelector((state) => state.auth);

  if (!authInitialized) {
    return <AuthSplash />;
  }

  if (user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
