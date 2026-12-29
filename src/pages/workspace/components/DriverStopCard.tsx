import { useState, type DragEvent } from 'react';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import {
  Box,
  Button,
  Chip,
  Collapse,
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
  Tooltip,
  Typography,
} from '@mui/material';
import { PriorityChip, StatusChip } from '@/components/common/ShipmentChips';
import type { Shipment } from '@/features/shipments/types/shipment.types';
import { formatCurrency } from '@/features/shipments/utils/shipmentMapper';

interface DriverStopCardProps {
  shipment: Shipment;
  index: number;
  totalStops: number;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: (e: DragEvent<HTMLDivElement>, shipmentId: string) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, shipmentId: string) => void;
  onDrop: (e: DragEvent<HTMLDivElement>, targetId: string) => void;
  onDragEnd: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onMarkDelivered: (shipmentId: string) => void;
  onOpenFailDialog: (shipment: Shipment) => void;
}

export function DriverStopCard({
  shipment,
  index,
  totalStops,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
  onMarkDelivered,
  onOpenFailDialog,
}: DriverStopCardProps) {
  const [expanded, setExpanded] = useState(false);

  const isDelivered = shipment.status === 'Delivered';
  const isFailed = shipment.status === 'Failed';
  const isPending = shipment.status === 'Out for Delivery';

  const cardBg = isDelivered
    ? '#ecfdf5'
    : isFailed
      ? '#fef2f2'
      : '#ffffff';

  const borderColor = isDragOver
    ? '#00695c'
    : isDelivered
      ? '#a7f3d0'
      : isFailed
        ? '#fecaca'
        : '#e2e8f0';

  const badgeBg = isDelivered ? '#059669' : isFailed ? '#dc2626' : '#00695c';

  return (
    <Paper
      variant="outlined"
      draggable
      onDragStart={(e) => onDragStart(e, shipment.id)}
      onDragOver={(e) => onDragOver(e, shipment.id)}
      onDrop={(e) => onDrop(e, shipment.id)}
      onDragEnd={onDragEnd}
      className="overflow-hidden transition-all"
      sx={{
        bgcolor: cardBg,
        borderColor,
        borderWidth: isDragOver ? 2 : 1,
        opacity: isDragging ? 0.55 : 1,
      }}
    >
      <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
          }}
        >
          {/* Left: Drag Handle + Route Order + Stop Info */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 1.25, sm: 1.5 }}
            className="min-w-0 flex-1"
            sx={{ alignItems: { sm: 'center' } }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                justifyContent: { xs: 'space-between', sm: 'flex-start' },
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Tooltip title="Drag vertically to reorder route">
                  <Box className="flex cursor-grab items-center text-slate-400 active:cursor-grabbing">
                    <DragIndicatorIcon fontSize="small" />
                  </Box>
                </Tooltip>

                <Box
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  sx={{ bgcolor: badgeBg }}
                >
                  {shipment.routeOrder}
                </Box>

                <Box sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
                  <PriorityChip priority={shipment.priority} />
                </Box>
              </Stack>

              <Stack direction="row" spacing={0.25}>
                <IconButton
                  size="small"
                  disabled={index === 0}
                  onClick={onMoveUp}
                  aria-label="Move stop up"
                  sx={{ p: 0.5 }}
                >
                  <KeyboardArrowUpIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={index === totalStops - 1}
                  onClick={onMoveDown}
                  aria-label="Move stop down"
                  sx={{ p: 0.5 }}
                >
                  <KeyboardArrowDownIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>

            <Box className="min-w-0 flex-1">
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: '0.95rem', sm: '1rem' },
                    wordBreak: 'break-word',
                  }}
                >
                  {shipment.trackingId} &bull; {shipment.recipientName}
                </Typography>
                <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                  <PriorityChip priority={shipment.priority} />
                </Box>
                <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                  COD: {formatCurrency(shipment.codTotal)}
                </Typography>
              </Stack>

              <Tooltip
                title={`${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mt: 0.25,
                    display: '-webkit-box',
                    WebkitLineClamp: { xs: 2, sm: 1 },
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {shipment.streetAddress}, {shipment.city}, {shipment.state}{' '}
                  {shipment.postalCode} &bull; {shipment.phone}
                </Typography>
              </Tooltip>

              {isFailed && shipment.driverNote && (
                <Typography
                  variant="caption"
                  color="error"
                  className="mt-1 block"
                  sx={{ fontWeight: 600 }}
                >
                  Failure Note: {shipment.driverNote}
                </Typography>
              )}
            </Box>
          </Stack>

          {/* Right: Manifest Toggle + Delivery Execution Actions */}
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              alignItems: 'center',
              flexWrap: 'wrap',
              justifyContent: { xs: 'flex-start', md: 'flex-end' },
            }}
          >
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => setExpanded((prev) => !prev)}
              endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              sx={{ borderColor: '#cbd5e1', bgcolor: '#ffffff' }}
            >
              Manifest ({shipment.manifest.length})
            </Button>

            {isPending && (
              <>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleOutlineOutlinedIcon fontSize="small" />}
                  onClick={() => onMarkDelivered(shipment.id)}
                >
                  Deliver
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<ErrorOutlineOutlinedIcon fontSize="small" />}
                  onClick={() => onOpenFailDialog(shipment)}
                >
                  Fail
                </Button>
              </>
            )}

            {isDelivered && (
              <Chip
                size="small"
                color="success"
                icon={<CheckCircleOutlineOutlinedIcon />}
                label={`Delivered - COD Collected (${formatCurrency(shipment.codTotal)})`}
                sx={{
                  fontWeight: 600,
                  maxWidth: '100%',
                  height: 'auto',
                  '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 },
                }}
              />
            )}

            {isFailed && <StatusChip status="Failed" />}
          </Stack>
        </Stack>
      </Box>

      {/* Expandable Parcel Manifest */}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Divider />
        <Box sx={{ bgcolor: '#ffffff', p: { xs: 1.5, sm: 2.5 } }}>
          <Typography variant="subtitle2" className="mb-2" sx={{ fontWeight: 700 }}>
            Parcel Manifest Items
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 420 }}>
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
        </Box>
      </Collapse>
    </Paper>
  );
}
