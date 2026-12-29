import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { DEFAULT_DRIVER_ID } from '../utils/shipmentMapper';

export const selectAllShipments = (state: RootState) => state.shipments.items;
export const selectShipmentsLoading = (state: RootState) => state.shipments.loading;
export const selectShipmentsInitialized = (state: RootState) => state.shipments.initialized;
export const selectShipmentsError = (state: RootState) => state.shipments.error;

export const selectUnassignedShipments = createSelector(
  [selectAllShipments],
  (shipments) => shipments.filter((s) => s.status === 'Unassigned' || !s.assignedDriverId),
);

export const selectDriverQueue = createSelector(
  [selectAllShipments],
  (shipments) =>
    shipments
      .filter((s) => s.assignedDriverId === DEFAULT_DRIVER_ID && s.status !== 'Unassigned')
      .sort((a, b) => a.routeOrder - b.routeOrder),
);

export const selectUniqueCities = createSelector([selectAllShipments], (shipments) =>
  Array.from(new Set(shipments.map((s) => s.city))).sort((a, b) => a.localeCompare(b)),
);

export const selectDriverKpis = createSelector([selectDriverQueue], (driverStops) => {
  const assignedStopsCount = driverStops.length;
  const completedDeliveries = driverStops.filter((s) => s.status === 'Delivered').length;
  const failedDeliveries = driverStops.filter((s) => s.status === 'Failed').length;
  const remainingCodCash = driverStops
    .filter((s) => s.status === 'Out for Delivery')
    .reduce((sum, s) => sum + s.codTotal, 0);

  return {
    assignedStopsCount,
    completedDeliveries,
    failedDeliveries,
    remainingCodCash,
  };
});
