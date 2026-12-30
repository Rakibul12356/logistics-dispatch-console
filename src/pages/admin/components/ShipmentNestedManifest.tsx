import {
  Alert,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '@/features/shipments/types/shipment.types';
import { formatCurrency } from '@/features/shipments/utils/shipmentMapper';

export const PRIORITY_OPTIONS: ShipmentPriority[] = ['Express', 'Standard', 'Fragile'];

export const STATUS_OPTIONS: ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

export const STATUS_SELECT_COLORS: Record<ShipmentStatus, string> = {
  Unassigned: '#475569',
  'Out for Delivery': '#1d4ed8',
  Delivered: '#047857',
  Failed: '#b91c1c',
};

interface ShipmentNestedManifestProps {
  shipment: Shipment;
  showHeader?: boolean;
  showFailureNote?: boolean;
}

export function ManifestItemCards({
  items,
  subtotalLabel = 'Subtotal',
}: {
  items: Shipment['manifest'];
  subtotalLabel?: string;
}) {
  return (
    <Stack spacing={1} sx={{ display: { xs: 'flex', sm: 'none' } }}>
      {items.map((item) => (
        <Paper
          key={item.id}
          variant="outlined"
          sx={{ p: 1.25, bgcolor: '#ffffff', borderColor: '#e2e8f0' }}
        >
          <Stack spacing={0.5}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item.title}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, flexShrink: 0 }}>
                {formatCurrency(item.discountedTotal)}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ alignItems: 'center', justifyContent: 'space-between' }}
            >
              <Typography variant="caption" color="text.secondary">
                Qty: <strong>{item.quantity}</strong> &times; {formatCurrency(item.price)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {subtotalLabel}
              </Typography>
            </Stack>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}

/**
 * Shared nested manifest view: compact item cards on mobile (< sm) and table on sm+.
 */
export function ShipmentNestedManifest({
  shipment,
  showHeader = true,
  showFailureNote = true,
}: ShipmentNestedManifestProps) {
  const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;

  return (
    <Stack spacing={1.5}>
      {showHeader && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            alignItems: { sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Nested Manifest &mdash; {shipment.trackingId} ({shipment.recipientName})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Full Address: {fullAddress}
          </Typography>
        </Stack>
      )}

      {showFailureNote && shipment.status === 'Failed' && shipment.driverNote && (
        <Alert severity="error" sx={{ py: 0.5 }}>
          <strong>Driver Failure Note:</strong> {shipment.driverNote}
        </Alert>
      )}

      {/* Mobile Manifest Item Cards (< sm) */}
      <ManifestItemCards items={shipment.manifest} />

      {/* Desktop / Tablet Manifest Table (>= sm) */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ display: { xs: 'none', sm: 'block' }, overflowX: 'auto' }}
      >
        <Table size="small">
          <TableHead sx={{ bgcolor: '#ffffff' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Product Title</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Qty
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Unit Price
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Subtotal
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shipment.manifest.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.title}</TableCell>
                <TableCell align="right">{item.quantity}</TableCell>
                <TableCell align="right">{formatCurrency(item.price)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  {formatCurrency(item.discountedTotal)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
