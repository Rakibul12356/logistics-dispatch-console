import { Chip, type ChipProps } from '@mui/material';
import type { ShipmentPriority, ShipmentStatus } from '@/features/shipments/types/shipment.types';

const PRIORITY_COLOR_MAP: Record<
  ShipmentPriority,
  { color: ChipProps['color']; sx: object }
> = {
  Express: {
    color: 'info',
    sx: { bgcolor: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe', fontWeight: 600 },
  },
  Fragile: {
    color: 'warning',
    sx: { bgcolor: '#fffbeb', color: '#b45309', borderColor: '#fde68a', fontWeight: 600 },
  },
  Standard: {
    color: 'default',
    sx: { bgcolor: '#f8fafc', color: '#475569', borderColor: '#cbd5e1', fontWeight: 600 },
  },
};

const STATUS_COLOR_MAP: Record<
  ShipmentStatus,
  { color: ChipProps['color']; sx: object }
> = {
  Unassigned: {
    color: 'default',
    sx: { bgcolor: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1', fontWeight: 600 },
  },
  'Out for Delivery': {
    color: 'primary',
    sx: { bgcolor: '#eff6ff', color: '#1e40af', borderColor: '#bfdbfe', fontWeight: 600 },
  },
  Delivered: {
    color: 'success',
    sx: { bgcolor: '#ecfdf5', color: '#047857', borderColor: '#a7f3d0', fontWeight: 600 },
  },
  Failed: {
    color: 'error',
    sx: { bgcolor: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca', fontWeight: 600 },
  },
};

export function PriorityChip({
  priority,
  size = 'small',
}: {
  priority: ShipmentPriority;
  size?: ChipProps['size'];
}) {
  const style = PRIORITY_COLOR_MAP[priority];
  return (
    <Chip
      size={size}
      variant="outlined"
      label={priority}
      sx={style.sx}
    />
  );
}

export function StatusChip({
  status,
  size = 'small',
}: {
  status: ShipmentStatus;
  size?: ChipProps['size'];
}) {
  const style = STATUS_COLOR_MAP[status];
  return (
    <Chip
      size={size}
      variant="outlined"
      label={status}
      sx={style.sx}
    />
  );
}
