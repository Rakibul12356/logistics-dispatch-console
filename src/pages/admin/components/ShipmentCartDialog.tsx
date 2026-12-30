import CloseIcon from '@mui/icons-material/Close';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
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
import { PriorityChip, StatusChip } from '@/components/common/ShipmentChips';
import type { Shipment } from '@/features/shipments/types/shipment.types';
import { formatCurrency } from '@/features/shipments/utils/shipmentMapper';
import { ManifestItemCards } from './ShipmentNestedManifest';

interface ShipmentCartDialogProps {
  shipment: Shipment | null;
  onClose: () => void;
}

export function ShipmentCartDialog({ shipment, onClose }: ShipmentCartDialogProps) {
  if (!shipment) return null;

  return (
    <Dialog open={Boolean(shipment)} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-2">
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <Inventory2OutlinedIcon color="primary" />
          <Typography variant="h6" component="span">
            Parcel Manifest &mdash; {shipment.trackingId}
          </Typography>
        </Stack>
        <IconButton aria-label="Close manifest dialog" onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="space-y-4 pt-4">
        <Paper variant="outlined" className="bg-slate-50 p-3.5">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ justifyContent: 'space-between' }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {shipment.recipientName} ({shipment.companyName})
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {shipment.streetAddress}, {shipment.city}, {shipment.state}{' '}
                {shipment.postalCode}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Phone: {shipment.phone}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
              <PriorityChip priority={shipment.priority} />
              <StatusChip status={shipment.status} />
            </Stack>
          </Stack>
        </Paper>

        {shipment.status === 'Failed' && shipment.driverNote && (
          <Alert severity="error">
            <strong>Driver Failure Note:</strong> {shipment.driverNote}
          </Alert>
        )}

        {/* Mobile Card View (< sm) */}
        <Stack spacing={1.25} sx={{ display: { xs: 'flex', sm: 'none' } }}>
          <ManifestItemCards
            items={shipment.manifest}
            subtotalLabel="Discounted Subtotal"
          />
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              bgcolor: '#f8fafc',
              borderColor: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              Total COD to Collect
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1e88e5' }}>
              {formatCurrency(shipment.codTotal)}
            </Typography>
          </Paper>
        </Stack>

        {/* Desktop / Tablet Table View (>= sm) */}
        <TableContainer
          component={Paper}
          variant="outlined"
          sx={{ display: { xs: 'none', sm: 'block' }, overflowX: 'auto' }}
        >
          <Table size="small">
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Product Title</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Qty
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Unit Price
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Discounted Subtotal
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shipment.manifest.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.title}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">{formatCurrency(item.price)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatCurrency(item.discountedTotal)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell colSpan={3} align="right" sx={{ fontWeight: 700 }}>
                  Total COD to Collect
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#1e88e5' }}>
                  {formatCurrency(shipment.codTotal)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <DialogActions className="px-6 pb-4">
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
