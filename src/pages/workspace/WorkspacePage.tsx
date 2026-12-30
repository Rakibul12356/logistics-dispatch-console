import { useState, type DragEvent } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useToast } from '@/components/common/ToastProvider';
import { selectDriverQueue } from '@/features/shipments/selectors/shipmentsSelectors';
import {
  reorderDriverRoute,
  updateShipmentStatus,
} from '@/features/shipments/slice/shipmentsSlice';
import type { Shipment } from '@/features/shipments/types/shipment.types';
import { DriverKpiCards } from './components/DriverKpiCards';
import { DriverStopCard } from './components/DriverStopCard';
import { FailDeliveryDialog } from './components/FailDeliveryDialog';

export function WorkspacePage() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const driverStops = useAppSelector(selectDriverQueue);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [failingShipment, setFailingShipment] = useState<Shipment | null>(null);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, shipmentId: string) => {
    e.dataTransfer.setData('text/plain', shipmentId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(shipmentId);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (targetId !== dragOverId) {
      setDragOverId(targetId);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    const activeId = e.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    setDragOverId(null);

    if (activeId && activeId !== targetId) {
      dispatch(reorderDriverRoute({ activeId, overId: targetId }));
      showToast('Delivery route order updated.', 'info');
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleMoveStop = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= driverStops.length) return;
    dispatch(
      reorderDriverRoute({
        activeId: driverStops[index].id,
        overId: driverStops[targetIndex].id,
      }),
    );
    showToast('Delivery route order updated.', 'info');
  };

  const handleMarkDelivered = (shipmentId: string) => {
    const target = driverStops.find((s) => s.id === shipmentId);
    dispatch(updateShipmentStatus({ shipmentId, status: 'Delivered' }));
    showToast(`${target?.trackingId ?? 'Stop'} marked as Delivered.`, 'success');
  };

  const handleConfirmFail = (shipmentId: string, reason: string) => {
    const target = driverStops.find((s) => s.id === shipmentId);
    dispatch(
      updateShipmentStatus({
        shipmentId,
        status: 'Failed',
        driverNote: reason,
      }),
    );
    showToast(`${target?.trackingId ?? 'Stop'} marked as Failed.`, 'warning');
  };

  return (
    <Stack spacing={3}>
      {/* Live KPI Summary Cards */}
      <DriverKpiCards />

      {/* Assigned Route Sequence */}
      <Box>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          className="mb-3"
          sx={{ alignItems: { sm: 'baseline' }, justifyContent: 'space-between' }}
        >
          <Box>
            <Typography variant="h6">
              My Assigned Route Sequence (Drag &amp; Drop to Reorder)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Synced live with Redux Store
            </Typography>
          </Box>
        </Stack>

        {driverStops.length === 0 ? (
          <Paper
            variant="outlined"
            className="border-dashed border-slate-300 bg-white p-10 text-center"
          >
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
              No stops assigned to your route yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ask your Dispatch Manager on the Admin console to drag shipments into your
              Active Driver Queue.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {driverStops.map((shipment, index) => (
              <DriverStopCard
                key={shipment.id}
                shipment={shipment}
                index={index}
                totalStops={driverStops.length}
                isDragging={draggingId === shipment.id}
                isDragOver={dragOverId === shipment.id && draggingId !== shipment.id}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                onMoveUp={() => handleMoveStop(index, -1)}
                onMoveDown={() => handleMoveStop(index, 1)}
                onMarkDelivered={handleMarkDelivered}
                onOpenFailDialog={setFailingShipment}
              />
            ))}
          </Stack>
        )}
      </Box>

      <FailDeliveryDialog
        shipment={failingShipment}
        onClose={() => setFailingShipment(null)}
        onConfirm={handleConfirmFail}
      />
    </Stack>
  );
}
