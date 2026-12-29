import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { axiosInstance } from '@/services/axiosInstance';
import type {
  DummyCartsResponse,
  DummyUsersResponse,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../types/shipment.types';
import { buildInitialShipments, DEFAULT_DRIVER_ID } from '../utils/shipmentMapper';

const STORAGE_KEY = 'abss_dispatch_shipments_v1';

export interface ShipmentsExtendedState {
  items: Shipment[];
  initialized: boolean;
  loading: boolean;
  error: string | null;
}

function loadFromStorage(): Shipment[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Shipment[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveToStorage(items: Shipment[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const seedShipments = createAsyncThunk<
  Shipment[],
  { forceRefresh?: boolean } | void,
  { rejectValue: string }
>('shipments/seedShipments', async (arg, { rejectWithValue }) => {
  try {
    if (!arg?.forceRefresh) {
      const cached = loadFromStorage();
      if (cached) return cached;
    }

    const [usersRes, cartsRes] = await Promise.all([
      axiosInstance.get<DummyUsersResponse>('/users', { params: { limit: 25 } }),
      axiosInstance.get<DummyCartsResponse>('/carts', { params: { limit: 20 } }),
    ]);

    const merged = buildInitialShipments(usersRes.data.users, cartsRes.data.carts);
    saveToStorage(merged);
    return merged;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to load shipments from DummyJSON.';
    return rejectWithValue(message);
  }
});

const cachedInitial = loadFromStorage();

const initialState: ShipmentsExtendedState = {
  items: cachedInitial ?? [],
  initialized: Boolean(cachedInitial),
  loading: false,
  error: null,
};

const normalizeDriverRouteOrders = (items: Shipment[], driverId: string) => {
  const driverStops = items
    .filter((s) => s.assignedDriverId === driverId)
    .sort((a, b) => a.routeOrder - b.routeOrder);

  driverStops.forEach((stop, idx) => {
    stop.routeOrder = idx + 1;
  });
};

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState,
  reducers: {
    assignShipmentToDriver: (
      state,
      action: PayloadAction<{ shipmentId: string; driverId?: string; targetIndex?: number }>,
    ) => {
      const { shipmentId, driverId = DEFAULT_DRIVER_ID, targetIndex } = action.payload;
      const target = state.items.find((s) => s.id === shipmentId);
      if (!target) return;

      const driverStops = state.items
        .filter((s) => s.assignedDriverId === driverId && s.id !== shipmentId)
        .sort((a, b) => a.routeOrder - b.routeOrder);

      target.assignedDriverId = driverId;
      if (target.status === 'Unassigned') {
        target.status = 'Out for Delivery';
      }

      const insertAt =
        typeof targetIndex === 'number'
          ? Math.max(0, Math.min(targetIndex, driverStops.length))
          : driverStops.length;

      driverStops.splice(insertAt, 0, target);
      driverStops.forEach((stop, idx) => {
        stop.routeOrder = idx + 1;
      });

      saveToStorage(state.items);
    },

    unassignShipment: (state, action: PayloadAction<string>) => {
      const target = state.items.find((s) => s.id === action.payload);
      if (!target) return;

      const previousDriverId = target.assignedDriverId;
      target.assignedDriverId = null;
      target.routeOrder = 0;
      target.status = 'Unassigned';
      target.driverNote = '';

      if (previousDriverId) {
        normalizeDriverRouteOrders(state.items, previousDriverId);
      }

      saveToStorage(state.items);
    },

    reorderDriverRoute: (
      state,
      action: PayloadAction<{
        driverId?: string;
        activeId: string;
        overId: string;
      }>,
    ) => {
      const { driverId = DEFAULT_DRIVER_ID, activeId, overId } = action.payload;
      if (activeId === overId) return;

      const driverStops = state.items
        .filter((s) => s.assignedDriverId === driverId)
        .sort((a, b) => a.routeOrder - b.routeOrder);

      const oldIndex = driverStops.findIndex((s) => s.id === activeId);
      const newIndex = driverStops.findIndex((s) => s.id === overId);
      if (oldIndex === -1 || newIndex === -1) return;

      const [moved] = driverStops.splice(oldIndex, 1);
      driverStops.splice(newIndex, 0, moved);

      driverStops.forEach((stop, idx) => {
        stop.routeOrder = idx + 1;
      });

      saveToStorage(state.items);
    },

    updateShipmentPriority: (
      state,
      action: PayloadAction<{ shipmentId: string; priority: ShipmentPriority }>,
    ) => {
      const target = state.items.find((s) => s.id === action.payload.shipmentId);
      if (!target) return;
      target.priority = action.payload.priority;
      saveToStorage(state.items);
    },

    updateShipmentStatus: (
      state,
      action: PayloadAction<{
        shipmentId: string;
        status: ShipmentStatus;
        driverNote?: string;
      }>,
    ) => {
      const { shipmentId, status, driverNote } = action.payload;
      const target = state.items.find((s) => s.id === shipmentId);
      if (!target) return;

      if (status === 'Unassigned') {
        const previousDriverId = target.assignedDriverId;
        target.assignedDriverId = null;
        target.routeOrder = 0;
        target.status = 'Unassigned';
        target.driverNote = '';
        if (previousDriverId) {
          normalizeDriverRouteOrders(state.items, previousDriverId);
        }
      } else {
        if (!target.assignedDriverId) {
          target.assignedDriverId = DEFAULT_DRIVER_ID;
          const maxOrder = state.items
            .filter((s) => s.assignedDriverId === DEFAULT_DRIVER_ID)
            .reduce((max, s) => Math.max(max, s.routeOrder), 0);
          target.routeOrder = maxOrder + 1;
        }
        target.status = status;
        if (typeof driverNote === 'string') {
          target.driverNote = driverNote;
        } else if (status !== 'Failed') {
          target.driverNote = '';
        }
      }

      saveToStorage(state.items);
    },

    resetShipments: (state) => {
      localStorage.removeItem(STORAGE_KEY);
      state.items = [];
      state.initialized = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(seedShipments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(seedShipments.fulfilled, (state, action) => {
        state.items = action.payload;
        state.initialized = true;
        state.loading = false;
        state.error = null;
      })
      .addCase(seedShipments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to seed shipments.';
      });
  },
});

export const {
  assignShipmentToDriver,
  unassignShipment,
  reorderDriverRoute,
  updateShipmentPriority,
  updateShipmentStatus,
  resetShipments,
} = shipmentsSlice.actions;

export default shipmentsSlice.reducer;
