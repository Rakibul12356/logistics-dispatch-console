import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { shipmentsAdapter } from '../slice/shipmentsSlice';
import { DEFAULT_DRIVER_ID } from '../utils/shipmentMapper';

const adapterSelectors = shipmentsAdapter.getSelectors<RootState>(
  (state) => state.shipments,
);

export const selectAllShipments = adapterSelectors.selectAll;
export const selectShipmentEntities = adapterSelectors.selectEntities;
export const selectShipmentById = adapterSelectors.selectById;

export const selectShipmentsLoading = (state: RootState) => state.shipments.loading;
export const selectShipmentsInitialized = (state: RootState) => state.shipments.initialized;
export const selectShipmentsError = (state: RootState) => state.shipments.error;

export interface ShipmentFilterParams {
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  cityFilter: string;
}

export const selectFilteredShipments = createSelector(
  [
    selectAllShipments,
    (_state: RootState, filters: ShipmentFilterParams) => filters.searchQuery,
    (_state: RootState, filters: ShipmentFilterParams) => filters.statusFilter,
    (_state: RootState, filters: ShipmentFilterParams) => filters.priorityFilter,
    (_state: RootState, filters: ShipmentFilterParams) => filters.cityFilter,
  ],
  (shipments, searchQuery, statusFilter, priorityFilter, cityFilter) => {
    const q = searchQuery.trim().toLowerCase();
    return shipments.filter((shipment) => {
      const matchesSearch =
        !q ||
        shipment.trackingId.toLowerCase().includes(q) ||
        shipment.recipientName.toLowerCase().includes(q) ||
        shipment.companyName.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'ALL' || shipment.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'ALL' || shipment.priority === priorityFilter;
      const matchesCity = cityFilter === 'ALL' || shipment.city === cityFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesCity;
    });
  },
);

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
