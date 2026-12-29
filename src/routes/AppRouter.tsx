import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { AdminPage } from '@/pages/admin/AdminPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { WorkspacePage } from '@/pages/workspace/WorkspacePage';
import { ROUTE_PATHS } from './routePaths';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
      <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />

      {/* ProtectedRoute is ready in src/routes/ProtectedRoute.tsx to wrap these routes once Auth is connected */}
      <Route element={<MainLayout />}>
        <Route path={ROUTE_PATHS.WORKSPACE} element={<WorkspacePage />} />
        <Route path={ROUTE_PATHS.ADMIN} element={<AdminPage />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
    </Routes>
  );
}
