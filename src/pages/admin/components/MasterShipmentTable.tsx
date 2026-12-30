import { useMemo, useState, type MouseEvent } from 'react';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import {
  Box,
  Button,
  Paper,
  Popover,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useToast } from '@/components/common/ToastProvider';
import {
  selectAllShipments,
  selectFilteredShipments,
  selectUniqueCities,
} from '@/features/shipments/selectors/shipmentsSelectors';
import {
  seedShipments,
  updateShipmentPriority,
  updateShipmentStatus,
} from '@/features/shipments/slice/shipmentsSlice';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '@/features/shipments/types/shipment.types';
import { formatCurrency } from '@/features/shipments/utils/shipmentMapper';
import { ShipmentCartDialog } from './ShipmentCartDialog';
import { ShipmentTableRow } from './ShipmentTableRow';
import { ShipmentTableToolbar } from './ShipmentTableToolbar';

/**
 * Operational master shipment table with search, filters, sticky columns, and manifest views.
 */
export function MasterShipmentTable() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const shipments = useAppSelector(selectAllShipments);
  const cities = useAppSelector(selectUniqueCities);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('ALL');

  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [expandedRowIds, setExpandedRowIds] = useState<Record<string, boolean>>({});
  const [manifestPopover, setManifestPopover] = useState<{
    anchorEl: HTMLElement;
    shipment: Shipment;
  } | null>(null);

  const filteredShipments = useAppSelector((state) =>
    selectFilteredShipments(state, {
      searchQuery,
      statusFilter,
      priorityFilter,
      cityFilter,
    }),
  );

  const selectedShipment = useMemo(
    () => shipments.find((s) => s.id === selectedShipmentId) ?? null,
    [shipments, selectedShipmentId],
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    cityFilter !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setCityFilter('ALL');
  };

  const handleResetSeed = async () => {
    try {
      await dispatch(seedShipments({ forceRefresh: true })).unwrap();
      showToast('Shipments refreshed from DummyJSON.', 'success');
    } catch {
      showToast('Failed to refresh shipments from DummyJSON.', 'error');
    }
  };

  const toggleExpandRow = (shipmentId: string) => {
    setExpandedRowIds((prev) => ({
      ...prev,
      [shipmentId]: !prev[shipmentId],
    }));
  };

  const handleOpenManifestPopover = (
    e: MouseEvent<HTMLElement>,
    shipment: Shipment,
  ) => {
    setManifestPopover({
      anchorEl: e.currentTarget,
      shipment,
    });
  };

  const handlePriorityChange = (
    shipment: Shipment,
    nextPriority: ShipmentPriority,
  ) => {
    dispatch(
      updateShipmentPriority({
        shipmentId: shipment.id,
        priority: nextPriority,
      }),
    );
    showToast(`${shipment.trackingId} priority set to ${nextPriority}.`, 'success');
  };

  const handleStatusChange = (
    shipment: Shipment,
    nextStatus: ShipmentStatus,
  ) => {
    dispatch(
      updateShipmentStatus({
        shipmentId: shipment.id,
        status: nextStatus,
      }),
    );
    showToast(
      `${shipment.trackingId} status updated to ${nextStatus}.`,
      nextStatus === 'Failed' ? 'error' : 'success',
    );
  };

  return (
    <Paper variant="outlined" className="overflow-hidden border-slate-200 p-4">
      <ShipmentTableToolbar
        filteredCount={filteredShipments.length}
        totalCount={shipments.length}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        cityFilter={cityFilter}
        cities={cities}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchQuery}
        onStatusFilterChange={setStatusFilter}
        onPriorityFilterChange={setPriorityFilter}
        onCityFilterChange={setCityFilter}
        onClearFilters={handleClearFilters}
        onResetSeed={handleResetSeed}
      />

      {/* Horizontally Scrollable Table with Sticky Pinned Columns on Desktop (>= md) */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          maxHeight: 560,
          overflowX: 'auto',
          borderColor: '#e2e8f0',
        }}
      >
        <Table stickyHeader size="small" sx={{ minWidth: 1320 }}>
          <TableHead>
            <TableRow>
              {/* Sticky Left Column Header (sticky horizontally on md+) */}
              <TableCell
                sx={{
                  position: 'sticky',
                  left: { xs: 'auto', md: 0 },
                  zIndex: { xs: 2, md: 4 },
                  minWidth: { xs: 132, sm: 158 },
                  bgcolor: '#f8fafc',
                  fontWeight: 700,
                  borderRight: { xs: 'none', md: '1px solid #e2e8f0' },
                  boxShadow: { xs: 'none', md: '2px 0 4px rgba(15, 23, 42, 0.04)' },
                }}
              >
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <PushPinOutlinedIcon sx={{ fontSize: 15, color: '#1e88e5' }} />
                  <span>Tracking ID</span>
                </Stack>
              </TableCell>
              <TableCell sx={{ minWidth: 180, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Recipient &amp; Company
              </TableCell>
              <TableCell sx={{ minWidth: 140, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Phone
              </TableCell>
              <TableCell sx={{ minWidth: 190, maxWidth: 210, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Full Street Address
              </TableCell>
              <TableCell sx={{ minWidth: 145, bgcolor: '#f8fafc', fontWeight: 700 }}>
                City / Postal Code
              </TableCell>
              <TableCell sx={{ minWidth: 220, maxWidth: 250, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Parcel Manifest Summary
              </TableCell>
              <TableCell
                align="right"
                sx={{ minWidth: 105, bgcolor: '#f8fafc', fontWeight: 700 }}
              >
                COD Total
              </TableCell>
              <TableCell sx={{ minWidth: 140, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Priority
              </TableCell>
              <TableCell sx={{ minWidth: 170, bgcolor: '#f8fafc', fontWeight: 700 }}>
                Status
              </TableCell>
              {/* Sticky Right Column Header (sticky horizontally on md+) */}
              <TableCell
                align="center"
                sx={{
                  position: 'sticky',
                  right: { xs: 'auto', md: 0 },
                  zIndex: { xs: 2, md: 4 },
                  minWidth: { xs: 98, sm: 120 },
                  bgcolor: '#f8fafc',
                  fontWeight: 700,
                  borderLeft: { xs: 'none', md: '1px solid #e2e8f0' },
                  boxShadow: { xs: 'none', md: '-2px 0 4px rgba(15, 23, 42, 0.04)' },
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredShipments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    No shipments match the active search or filters.
                  </Typography>
                  {hasActiveFilters && (
                    <Button size="small" onClick={handleClearFilters}>
                      Reset Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredShipments.map((shipment) => (
                <ShipmentTableRow
                  key={shipment.id}
                  shipment={shipment}
                  isExpanded={Boolean(expandedRowIds[shipment.id])}
                  onToggleExpand={toggleExpandRow}
                  onOpenManifestPopover={handleOpenManifestPopover}
                  onPriorityChange={handlePriorityChange}
                  onStatusChange={handleStatusChange}
                  onOpenCart={setSelectedShipmentId}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Manifest Popover */}
      <Popover
        open={Boolean(manifestPopover)}
        anchorEl={manifestPopover?.anchorEl}
        onClose={() => setManifestPopover(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        {manifestPopover && (
          <Box sx={{ p: 2, maxWidth: 360 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              {manifestPopover.shipment.trackingId} &mdash; Parcel Contents
            </Typography>
            <Stack spacing={0.75}>
              {manifestPopover.shipment.manifest.map((item) => (
                <Stack
                  key={item.id}
                  direction="row"
                  spacing={2}
                  sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" noWrap sx={{ maxWidth: 230 }}>
                    {item.title} (&times;{item.quantity})
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {formatCurrency(item.discountedTotal)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}
      </Popover>

      <ShipmentCartDialog
        shipment={selectedShipment}
        onClose={() => setSelectedShipmentId(null)}
      />
    </Paper>
  );
}
