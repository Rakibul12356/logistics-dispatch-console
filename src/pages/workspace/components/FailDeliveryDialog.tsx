import { useEffect, useState, type FormEvent } from 'react';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { Shipment } from '@/features/shipments/types/shipment.types';

interface FailDeliveryDialogProps {
  shipment: Shipment | null;
  onClose: () => void;
  onConfirm: (shipmentId: string, reason: string) => void;
}

export function FailDeliveryDialog({
  shipment,
  onClose,
  onConfirm,
}: FailDeliveryDialogProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (shipment) {
      setReason(shipment.driverNote || '');
      setError(null);
    }
  }, [shipment]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!shipment) return;

    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Please enter a brief failure reason before saving.');
      return;
    }

    onConfirm(shipment.id, trimmed);
    onClose();
  };

  return (
    <Dialog
      open={Boolean(shipment)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
    >
      <BoxForm onSubmit={handleSubmit}>
        <DialogTitle>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <ErrorOutlineOutlinedIcon color="error" />
            <Typography variant="h6" component="span">
              Report Failed Delivery ({shipment?.trackingId})
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent className="space-y-3 pt-1">
          {shipment && (
            <Typography variant="body2" color="text.secondary">
              Recipient: <strong>{shipment.recipientName}</strong> &bull;{' '}
              {shipment.streetAddress}
            </Typography>
          )}

          <TextField
            autoFocus
            multiline
            rows={3}
            fullWidth
            label="Reason for delivery failure"
            placeholder="e.g., Customer unavailable, gate locked, incorrect phone..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            error={Boolean(error)}
            helperText={error}
          />
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="error">
            Save Failure Note
          </Button>
        </DialogActions>
      </BoxForm>
    </Dialog>
  );
}

function BoxForm({
  onSubmit,
  children,
}: {
  onSubmit: (e: FormEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <form onSubmit={onSubmit} noValidate>
      {children}
    </form>
  );
}
