import { useState, type DragEvent } from 'react';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import PersonRemoveOutlinedIcon from '@mui/icons-material/PersonRemoveOutlined';
import {
  Box,
  Chip,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { PriorityChip, StatusChip } from '@/components/common/ShipmentChips';
import { useToast } from '@/components/common/ToastProvider';
import {
  selectDriverQueue,
  selectUnassignedShipments,
} from '@/features/shipments/selectors/shipmentsSelectors';
import {
  assignShipmentToDriver,
  unassignShipment,
} from '@/features/shipments/slice/shipmentsSlice';
import {
  DEFAULT_DRIVER_EMAIL,
  formatCurrency,
} from '@/features/shipments/utils/shipmentMapper';

type DragSource = 'pool' | 'queue';

interface DragPayload {
  shipmentId: string;
  source: DragSource;
}

export function DispatchBoard() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const unassignedShipments = useAppSelector(selectUnassignedShipments);
  const driverQueue = useAppSelector(selectDriverQueue);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overTarget, setOverTarget] = useState<DragSource | null>(null);

  const handleDragStart = (
    e: DragEvent<HTMLDivElement>,
    shipmentId: string,
    source: DragSource,
  ) => {
    const payload: DragPayload = { shipmentId, source };
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(shipmentId);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverTarget(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, target: DragSource) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overTarget !== target) {
      setOverTarget(target);
    }
  };

  const handleDropOnQueue = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOverTarget(null);
    setDraggingId(null);

    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;

    try {
      const payload = JSON.parse(raw) as DragPayload;
      if (payload.source === 'pool' && payload.shipmentId) {
        const targetShipment = unassignedShipments.find(
          (s) => s.id === payload.shipmentId,
        );
        dispatch(assignShipmentToDriver({ shipmentId: payload.shipmentId }));
        showToast(
          `${targetShipment?.trackingId ?? 'Shipment'} assigned to active driver queue.`,
          'success',
        );
      }
    } catch {
      // Ignore malformed drag payload
    }
  };

  const handleDropOnPool = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOverTarget(null);
    setDraggingId(null);

    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;

    try {
      const payload = JSON.parse(raw) as DragPayload;
      if (payload.source === 'queue' && payload.shipmentId) {
        const targetShipment = driverQueue.find((s) => s.id === payload.shipmentId);
        dispatch(unassignShipment(payload.shipmentId));
        showToast(
          `${targetShipment?.trackingId ?? 'Shipment'} returned to unassigned pool.`,
          'info',
        );
      }
    } catch {
      // Ignore malformed drag payload
    }
  };

  return (
    <Box>
      <Typography variant="h6" className="mb-3">
        Split-Screen Drag-and-Drop Dispatch Board
      </Typography>

      <Grid container spacing={2.5}>
        {/* Left Column: Unassigned Shipments Pool */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            variant="outlined"
            onDragOver={(e) => handleDragOver(e, 'pool')}
            onDragLeave={() => setOverTarget((prev) => (prev === 'pool' ? null : prev))}
            onDrop={handleDropOnPool}
            className="flex h-full flex-col p-4 transition-colors"
            sx={{
              borderColor: overTarget === 'pool' ? '#1e88e5' : '#e2e8f0',
              bgcolor: overTarget === 'pool' ? '#f8fafc' : '#ffffff',
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              className="mb-3"
              sx={{
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Unassigned Shipments Pool (DummyJSON)
                </Typography>
                <Chip
                  size="small"
                  label={unassignedShipments.length}
                  sx={{ bgcolor: '#e2e8f0', fontWeight: 700 }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Drag right to assign
              </Typography>
            </Stack>

            <Box className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
              {unassignedShipments.length === 0 ? (
                <Box className="flex h-36 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center">
                  <Typography variant="body2" color="text.secondary">
                    All shipments are currently assigned. Drag a stop back here to unassign.
                  </Typography>
                </Box>
              ) : (
                unassignedShipments.map((shipment) => (
                  <Paper
                    key={shipment.id}
                    variant="outlined"
                    draggable
                    onDragStart={(e) => handleDragStart(e, shipment.id, 'pool')}
                    onDragEnd={handleDragEnd}
                    className="flex cursor-grab items-center justify-between gap-2 p-3 transition-all hover:border-blue-400 hover:shadow-xs active:cursor-grabbing"
                    sx={{
                      opacity: draggingId === shipment.id ? 0.5 : 1,
                      borderColor: '#e2e8f0',
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.25}
                      className="min-w-0 flex-1"
                      sx={{ alignItems: 'center' }}
                    >
                      <DragIndicatorIcon
                        fontSize="small"
                        className="shrink-0 text-slate-400"
                      />
                      <Box className="min-w-0 flex-1">
                        <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                          {shipment.trackingId} &bull; {shipment.recipientName}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                          sx={{ display: 'block' }}
                        >
                          {shipment.streetAddress}, {shipment.city}, {shipment.state}{' '}
                          {shipment.postalCode} &bull; {formatCurrency(shipment.codTotal)}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                      <PriorityChip priority={shipment.priority} />
                      <Tooltip title="Assign to active driver queue">
                        <IconButton
                          size="small"
                          color="primary"
                          aria-label={`Assign ${shipment.trackingId}`}
                          onClick={() => {
                            dispatch(assignShipmentToDriver({ shipmentId: shipment.id }));
                            showToast(
                              `${shipment.trackingId} assigned to active driver queue.`,
                              'success',
                            );
                          }}
                        >
                          <ArrowForwardOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Paper>
                ))
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Right Column: Active Driver Queue */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            variant="outlined"
            className="flex h-full flex-col p-4"
            sx={{ borderColor: '#e2e8f0' }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              className="mb-3"
              sx={{
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Active Driver Queue ({DEFAULT_DRIVER_EMAIL})
                </Typography>
                <Chip
                  size="small"
                  color="primary"
                  label={driverQueue.length}
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Syncs live to /workspace
              </Typography>
            </Stack>

            <Box
              onDragOver={(e) => handleDragOver(e, 'queue')}
              onDragLeave={() => setOverTarget((prev) => (prev === 'queue' ? null : prev))}
              onDrop={handleDropOnQueue}
              className="max-h-[320px] min-h-[200px] flex-1 space-y-2.5 overflow-y-auto rounded-lg p-3 transition-colors"
              sx={{
                border:
                  overTarget === 'queue'
                    ? '2px dashed #1e88e5'
                    : '2px dashed #93c5fd',
                bgcolor: overTarget === 'queue' ? '#dbeafe' : '#f0f7ff',
              }}
            >
              {driverQueue.length === 0 ? (
                <Box className="flex h-40 items-center justify-center text-center">
                  <Typography variant="body2" color="text.secondary">
                    Drop shipments here to assign them to the active driver queue.
                  </Typography>
                </Box>
              ) : (
                driverQueue.map((shipment) => (
                  <Paper
                    key={shipment.id}
                    variant="outlined"
                    draggable={shipment.status === 'Out for Delivery'}
                    onDragStart={(e) => handleDragStart(e, shipment.id, 'queue')}
                    onDragEnd={handleDragEnd}
                    className="flex items-center justify-between gap-2 bg-white p-3 transition-all"
                    sx={{
                      opacity: draggingId === shipment.id ? 0.5 : 1,
                      cursor:
                        shipment.status === 'Out for Delivery' ? 'grab' : 'default',
                      borderColor: '#cbd5e1',
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.25}
                      className="min-w-0 flex-1"
                      sx={{ alignItems: 'center' }}
                    >
                      <DragIndicatorIcon
                        fontSize="small"
                        className="shrink-0 text-slate-400"
                      />
                      <Box
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        sx={{ bgcolor: '#1e88e5' }}
                      >
                        {shipment.routeOrder}
                      </Box>
                      <Box className="min-w-0 flex-1">
                        <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
                          {shipment.trackingId} &bull; {shipment.recipientName}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                          sx={{ display: 'block' }}
                        >
                          {shipment.streetAddress}, {shipment.city}, {shipment.state}{' '}
                          {shipment.postalCode}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                      <StatusChip status={shipment.status} />
                      <Tooltip title="Return to unassigned pool">
                        <IconButton
                          size="small"
                          color="default"
                          aria-label={`Unassign ${shipment.trackingId}`}
                          onClick={() => {
                            dispatch(unassignShipment(shipment.id));
                            showToast(
                              `${shipment.trackingId} returned to unassigned pool.`,
                              'info',
                            );
                          }}
                        >
                          <PersonRemoveOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Paper>
                ))
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
