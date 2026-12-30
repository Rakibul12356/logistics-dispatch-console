import { useState, type FormEvent } from 'react';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { useToast } from '@/components/common/ToastProvider';
import { auth } from '@/config/firebase';
import { setAuthUser } from '@/features/auth/slice/authSlice';
import type { UserRole } from '@/features/auth/types/auth.types';
import {
  ADMIN_EMAIL,
  DRIVER_EMAIL,
  getDefaultRouteForRole,
  getFirebaseAuthErrorMessage,
  resolveRoleFromEmail,
} from '@/features/auth/utils/roleMapper';

const DEMO_ACCOUNTS: Record<UserRole, { email: string; password: string }> = {
  admin: {
    email: ADMIN_EMAIL,
    password: 'Password123!',
  },
  user: {
    email: DRIVER_EMAIL,
    password: 'Password123!',
  },
};

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const handleFillDemo = (role: UserRole) => {
    const account = DEMO_ACCOUNTS[role];
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setError(null);
  };

  const validate = () => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const userEmail = credential.user.email ?? email.trim();
      const role = resolveRoleFromEmail(userEmail);

      dispatch(
        setAuthUser({
          uid: credential.user.uid,
          email: userEmail,
          role,
          displayName:
            credential.user.displayName ??
            (role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver'),
        }),
      );

      showToast(
        `Signed in as ${role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver'}.`,
        'success',
      );
      navigate(getDefaultRouteForRole(role), { replace: true });
    } catch (err) {
      setError(getFirebaseAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      className="flex min-h-screen items-center justify-center p-4"
      sx={{ bgcolor: '#f1f5f9' }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          className="overflow-hidden border border-slate-200/80"
          sx={{ borderRadius: 3 }}
        >
          {/* Top Brand Strip */}
          <Box
            className="px-5 py-5 text-white sm:px-8 sm:py-6"
            sx={{ bgcolor: 'primary.main' }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Box className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <LocalShippingOutlinedIcon fontSize="medium" />
              </Box>
              <Box>
                <Typography variant="h6" className="leading-tight">
                  DispatchFlow Console
                </Typography>
                <Typography variant="caption" className="text-blue-100">
                  Last-Mile Logistics &amp; Route Dispatch Portal
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Login Form Body */}
          <Box component="form" onSubmit={handleSubmit} noValidate className="p-5 sm:p-8">
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h5" gutterBottom>
                  Sign in to your console
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Access the Dispatch Manager console or Delivery Driver workspace.
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              <TextField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email}
                placeholder="admin@dispatch.demo"
                fullWidth
                autoComplete="email"
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={Boolean(fieldErrors.password)}
                helperText={fieldErrors.password}
                placeholder="Enter your password"
                fullWidth
                autoComplete="current-password"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <LockOutlinedIcon />
                  )
                }
                fullWidth
                sx={{ py: 1.3 }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>

              <Divider>
                <Typography variant="caption" color="text.secondary">
                  FILL DEMO CREDENTIALS
                </Typography>
              </Divider>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  type="button"
                  variant="outlined"
                  color="primary"
                  startIcon={<AdminPanelSettingsOutlinedIcon />}
                  onClick={() => handleFillDemo('admin')}
                  fullWidth
                >
                  Fill Admin Demo
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  color="secondary"
                  startIcon={<LocalShippingOutlinedIcon />}
                  onClick={() => handleFillDemo('user')}
                  fullWidth
                >
                  Fill Driver Demo
                </Button>
              </Stack>

              <Box className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <Typography variant="caption" color="text.secondary" component="div">
                  <strong>Admin:</strong> {ADMIN_EMAIL} &nbsp;|&nbsp;{' '}
                  <strong>Driver:</strong> {DRIVER_EMAIL} &nbsp;|&nbsp;{' '}
                  <strong>Password:</strong> Password123!
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
