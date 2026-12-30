import { useEffect } from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  LinearProgress,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { signOut } from 'firebase/auth';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useToast } from '@/components/common/ToastProvider';
import { auth } from '@/config/firebase';
import { clearAuth } from '@/features/auth/slice/authSlice';
import {
  selectShipmentsError,
  selectShipmentsInitialized,
  selectShipmentsLoading,
} from '@/features/shipments/selectors/shipmentsSelectors';
import { seedShipments } from '@/features/shipments/slice/shipmentsSlice';
import { ROUTE_PATHS } from '@/routes/routePaths';

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showToast } = useToast();

  const authUser = useAppSelector((state) => state.auth.user);
  const initialized = useAppSelector(selectShipmentsInitialized);
  const loading = useAppSelector(selectShipmentsLoading);
  const error = useAppSelector(selectShipmentsError);

  const isAdminRoute = location.pathname.startsWith(ROUTE_PATHS.ADMIN);

  useEffect(() => {
    if (!initialized && !loading) {
      dispatch(seedShipments());
    }
  }, [dispatch, initialized, loading]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } finally {
      dispatch(clearAuth());
      showToast('Signed out successfully.', 'info');
      navigate(ROUTE_PATHS.LOGIN, { replace: true });
    }
  };

  const displayEmail =
    authUser?.email ??
    (isAdminRoute ? 'admin@dispatch.demo' : 'driver@dispatch.demo');

  return (
    <Box className="min-h-screen bg-slate-50">
      <AppBar
        position="sticky"
        elevation={1}
        sx={{
          bgcolor: isAdminRoute ? '#1565c0' : '#00897b',
        }}
      >
        <Toolbar
          sx={{
            mx: 'auto',
            width: '100%',
            maxWidth: 1536,
            justifyContent: 'space-between',
            gap: { xs: 1, sm: 2 },
            px: { xs: 1.5, sm: 3 },
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            className="min-w-0 flex-1"
            sx={{ alignItems: 'center' }}
          >
            {isAdminRoute ? <LocalShippingOutlinedIcon /> : <RouteOutlinedIcon />}
            <Typography
              variant="h6"
              component="div"
              noWrap
              sx={{
                fontSize: { xs: '1rem', sm: '1.25rem' },
                fontWeight: 700,
              }}
            >
              {isAdminRoute ? 'DispatchFlow Console' : 'Driver Route Workspace'}
            </Typography>
            <Chip
              size="small"
              label={
                isAdminRoute
                  ? 'Admin: Dispatch Manager'
                  : 'Normal User: Delivery Driver'
              }
              sx={{
                bgcolor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                fontWeight: 600,
                display: { xs: 'none', sm: 'inline-flex' },
              }}
            />
          </Stack>

          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', flexShrink: 0 }}
          >
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255,255,255,0.9)',
                display: { xs: 'none', md: 'block' },
              }}
            >
              {displayEmail}
            </Typography>

            <Button
              onClick={handleLogout}
              color="inherit"
              size="small"
              variant="outlined"
              startIcon={<LogoutOutlinedIcon fontSize="small" />}
              sx={{
                borderColor: 'rgba(255,255,255,0.45)',
                px: { xs: 1.25, sm: 1.75 },
                whiteSpace: 'nowrap',
                '&:hover': {
                  borderColor: '#ffffff',
                  bgcolor: 'rgba(255,255,255,0.12)',
                },
              }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
        {loading && <LinearProgress color="inherit" sx={{ height: 3 }} />}
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3 }, px: { xs: 1.5, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Paper
            variant="outlined"
            className="flex items-center gap-2.5 px-4 py-2.5"
            sx={{
              bgcolor: isAdminRoute ? '#fffbeb' : '#f0fdfa',
              borderColor: isAdminRoute ? '#fde68a' : '#99f6e4',
            }}
          >
            <InfoOutlinedIcon
              fontSize="small"
              sx={{ color: isAdminRoute ? '#b45309' : '#0f766e' }}
            />
            <Typography
              variant="body2"
              sx={{ color: isAdminRoute ? '#78350f' : '#115e59' }}
            >
              {isAdminRoute
                ? 'Dispatcher Control Center — Drag shipments into the active driver queue, edit priorities inline, and monitor last-mile operations.'
                : 'Driver Workspace — Drag stops to sequence your delivery route, inspect parcel manifests, and update delivery status.'}
            </Typography>
          </Paper>

          {error && (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => dispatch(seedShipments({ forceRefresh: true }))}
                >
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          <Outlet />
        </Stack>
      </Container>
    </Box>
  );
}
