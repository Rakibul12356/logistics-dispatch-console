import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { AdminPage } from '@/pages/admin/AdminPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { WorkspacePage } from '@/pages/workspace/WorkspacePage';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import { ROUTE_PATHS } from './routePaths';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route element={<MainLayout />}>
          <Route path={ROUTE_PATHS.WORKSPACE} element={<WorkspacePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<MainLayout />}>
          <Route path={ROUTE_PATHS.ADMIN} element={<AdminPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
    </Routes>
  );
}
