import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import {
  Alert,
  Snackbar,
  type AlertColor,
  type SnackbarCloseReason,
} from '@mui/material';

interface ToastState {
  id: number;
  open: boolean;
  message: string;
  severity: AlertColor;
}

interface ToastContextValue {
  showToast: (message: string, severity?: AlertColor) => void;
}

const TOAST_STYLES: Record<
  AlertColor,
  { bgcolor: string; color: string; borderColor: string; iconColor: string }
> = {
  success: {
    bgcolor: '#ecfdf5',
    color: '#065f46',
    borderColor: '#a7f3d0',
    iconColor: '#10b981',
  },
  info: {
    bgcolor: '#eff6ff',
    color: '#1e40af',
    borderColor: '#bfdbfe',
    iconColor: '#1e88e5',
  },
  warning: {
    bgcolor: '#fffbeb',
    color: '#92400e',
    borderColor: '#fde68a',
    iconColor: '#f59e0b',
  },
  error: {
    bgcolor: '#fef2f2',
    color: '#991b1b',
    borderColor: '#fecaca',
    iconColor: '#ef4444',
  },
};

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Provides app-wide MUI Snackbar + Alert toast notifications.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>({
    id: 0,
    open: false,
    message: '',
    severity: 'success',
  });

  const showToast = useCallback((message: string, severity: AlertColor = 'success') => {
    setToast((prev) => ({
      id: prev.id + 1,
      open: true,
      message,
      severity,
    }));
  }, []);

  const handleClose = (
    _event: SyntheticEvent | Event | null,
    reason?: SnackbarCloseReason,
  ) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  const toastStyle = TOAST_STYLES[toast.severity];

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <Snackbar
        key={toast.id}
        open={toast.open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleClose}
          severity={toast.severity}
          variant="standard"
          sx={{
            width: '100%',
            fontWeight: 600,
            bgcolor: toastStyle.bgcolor,
            color: toastStyle.color,
            border: '1px solid',
            borderColor: toastStyle.borderColor,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
            '& .MuiAlert-icon': { color: toastStyle.iconColor },
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
