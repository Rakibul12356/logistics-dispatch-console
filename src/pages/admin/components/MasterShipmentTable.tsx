import { Fragment, useMemo, useState, type MouseEvent } from 'react';
import ClearIcon from '@mui/icons-material/Clear';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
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
import {
  formatCurrency,
  formatManifestSummary,
} from '@/features/shipments/utils/shipmentMapper';
import { ShipmentCartDialog } from './ShipmentCartDialog';

const PRIORITY_OPTIONS: ShipmentPriority[] = ['Express', 'Standard', 'Fragile'];
const STATUS_OPTIONS: ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

const STATUS_SELECT_COLORS: Record<ShipmentStatus, string> = {
  Unassigned: '#475569',
  'Out for Delivery': '#1d4ed8',
  Delivered: '#047857',
  Failed: '#b91c1c',
};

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

  return (
    <Paper variant="outlined" className="overflow-hidden border-slate-200 p-4">
      {/* Table Header & Multi-Filter Controls */}
      <Stack spacing={2} className="mb-4">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <Typography variant="h6">Master Shipment Table</Typography>
            <Chip
              size="small"
              label={`${filteredShipments.length} of ${shipments.length}`}
              variant="outlined"
              color="primary"
            />
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            {hasActiveFilters && (
              <Button
                size="small"
                color="inherit"
                startIcon={<ClearIcon fontSize="small" />}
                onClick={handleClearFilters}
              >
                Clear Filters
              </Button>
            )}
            <Tooltip title="Re-fetch fresh seed data from DummyJSON">
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon fontSize="small" />}
                onClick={async () => {
                  try {
                    await dispatch(seedShipments({ forceRefresh: true })).unwrap();
                    showToast('Shipments refreshed from DummyJSON.', 'success');
                  } catch {
                    showToast('Failed to refresh shipments from DummyJSON.', 'error');
                  }
                }}
              >
                Reset Seed
              </Button>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}
        >
          <TextField
            size="small"
            placeholder="Search by Tracking ID or Recipient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:max-w-sm"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <FormControl size="small" fullWidth sx={{ minWidth: { sm: 155 } }}>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                {STATUS_OPTIONS.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth sx={{ minWidth: { sm: 140 } }}>
              <InputLabel>Priority</InputLabel>
              <Select
                label="Priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Priorities</MenuItem>
                {PRIORITY_OPTIONS.map((priority) => (
                  <MenuItem key={priority} value={priority}>
                    {priority}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth sx={{ minWidth: { sm: 160 } }}>
              <InputLabel>City</InputLabel>
              <Select
                label="City"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Cities</MenuItem>
                {cities.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>
      </Stack>

      {/* Horizontally Scrollable Table with Sticky Pinned Columns, Expandable Nested Rows & Strict Overflow Discipline */}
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
              {/* Sticky Left Column Header */}
              <TableCell
                sx={{
                  position: 'sticky',
                  left: 0,
                  zIndex: 4,
                  minWidth: { xs: 132, sm: 158 },
                  bgcolor: '#f8fafc',
                  fontWeight: 700,
                  borderRight: '1px solid #e2e8f0',
                  boxShadow: '2px 0 4px rgba(15, 23, 42, 0.04)',
                }}
              >
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <PushPinOutlinedIcon sx={{ fontSize: 15, color: '#1565c0' }} />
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
              {/* Sticky Right Column Header */}
              <TableCell
                align="center"
                sx={{
                  position: 'sticky',
                  right: 0,
                  zIndex: 4,
                  minWidth: { xs: 98, sm: 120 },
                  bgcolor: '#f8fafc',
                  fontWeight: 700,
                  borderLeft: '1px solid #e2e8f0',
                  boxShadow: '-2px 0 4px rgba(15, 23, 42, 0.04)',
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
              filteredShipments.map((shipment: Shipment) => {
                const manifestSummary = formatManifestSummary(shipment);
                const fullAddressTooltip = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;
                const isExpanded = Boolean(expandedRowIds[shipment.id]);

                return (
                  <Fragment key={shipment.id}>
                    <TableRow
                      hover
                      sx={{
                        '&:hover td': { bgcolor: '#f8fafc' },
                      }}
                    >
                      {/* 1. Sticky Left: Expand Toggle + Tracking ID */}
                      <TableCell
                        sx={{
                          position: 'sticky',
                          left: 0,
                          zIndex: 2,
                          bgcolor: isExpanded ? '#f8fafc' : '#ffffff',
                          borderRight: '1px solid #e2e8f0',
                          boxShadow: '2px 0 4px rgba(15, 23, 42, 0.04)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                          <Tooltip title={isExpanded ? 'Collapse details' : 'Expand nested manifest'}>
                            <IconButton
                              size="small"
                              aria-label={`Toggle details for ${shipment.trackingId}`}
                              onClick={() => toggleExpandRow(shipment.id)}
                              sx={{ p: 0.25 }}
                            >
                              {isExpanded ? (
                                <KeyboardArrowDownIcon fontSize="small" />
                              ) : (
                                <KeyboardArrowRightIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                          <Typography
                            variant="body2"
                            color="primary"
                            onClick={() => toggleExpandRow(shipment.id)}
                            sx={{
                              fontWeight: 700,
                              cursor: 'pointer',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            {shipment.trackingId}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* 2. Recipient & Company */}
                      <TableCell sx={{ maxWidth: 195 }}>
                        <Tooltip title={`${shipment.recipientName} — ${shipment.companyName}`}>
                          <Box>
                            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                              {shipment.recipientName}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              noWrap
                              sx={{ display: 'block' }}
                            >
                              {shipment.companyName}
                            </Typography>
                          </Box>
                        </Tooltip>
                      </TableCell>

                      {/* 3. Phone */}
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2">{shipment.phone}</Typography>
                      </TableCell>

                      {/* 4. Full Street Address (Truncated + Tooltip) */}
                      <TableCell sx={{ maxWidth: 210 }}>
                        <Tooltip title={fullAddressTooltip} arrow placement="top">
                          <Typography variant="body2" noWrap>
                            {shipment.streetAddress}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* 5. City / Postal Code */}
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" noWrap>
                          {shipment.city} {shipment.postalCode}
                        </Typography>
                      </TableCell>

                      {/* 6. Parcel Manifest Summary (Truncated + Tooltip + Click Popover) */}
                      <TableCell sx={{ maxWidth: 250 }}>
                        <Tooltip title="Hover summary or click to open manifest popover" arrow>
                          <Typography
                            variant="body2"
                            noWrap
                            onClick={(e) => handleOpenManifestPopover(e, shipment)}
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                            }}
                          >
                            {manifestSummary}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* 7. COD Total */}
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {formatCurrency(shipment.codTotal)}
                        </Typography>
                      </TableCell>

                      {/* 8. Inline Priority Editor */}
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Select
                          size="small"
                          value={shipment.priority}
                          onChange={(e) => {
                            const nextPriority = e.target.value as ShipmentPriority;
                            dispatch(
                              updateShipmentPriority({
                                shipmentId: shipment.id,
                                priority: nextPriority,
                              }),
                            );
                            showToast(
                              `${shipment.trackingId} priority set to ${nextPriority}.`,
                              'success',
                            );
                          }}
                          sx={{
                            minWidth: 118,
                            fontSize: '0.8125rem',
                            height: 30,
                          }}
                        >
                          {PRIORITY_OPTIONS.map((priority) => (
                            <MenuItem key={priority} value={priority}>
                              {priority}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>

                      {/* 9. Inline Status Editor */}
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Select
                          size="small"
                          value={shipment.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as ShipmentStatus;
                            dispatch(
                              updateShipmentStatus({
                                shipmentId: shipment.id,
                                status: nextStatus,
                              }),
                            );
                            showToast(
                              `${shipment.trackingId} status updated to ${nextStatus}.`,
                              'success',
                            );
                          }}
                          sx={{
                            minWidth: 150,
                            fontSize: '0.8125rem',
                            height: 30,
                            fontWeight: 600,
                            color: STATUS_SELECT_COLORS[shipment.status],
                          }}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <MenuItem key={status} value={status}>
                              {status}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>

                      {/* 10. Sticky Right: Actions */}
                      <TableCell
                        align="center"
                        sx={{
                          position: 'sticky',
                          right: 0,
                          zIndex: 2,
                          bgcolor: isExpanded ? '#f8fafc' : '#ffffff',
                          borderLeft: '1px solid #e2e8f0',
                          boxShadow: '-2px 0 4px rgba(15, 23, 42, 0.04)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                          onClick={() => setSelectedShipmentId(shipment.id)}
                          sx={{ py: 0.25, px: 1.25, fontSize: '0.75rem' }}
                        >
                          View Cart
                        </Button>
                      </TableCell>
                    </TableRow>

                    {/* Expandable Nested Row */}
                    <TableRow>
                      <TableCell
                        colSpan={10}
                        sx={{
                          py: 0,
                          borderBottom: isExpanded ? '1px solid #e2e8f0' : 0,
                          bgcolor: '#f8fafc',
                        }}
                      >
                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                          <Box
                            sx={{
                              p: 2,
                              position: 'sticky',
                              left: 0,
                              maxWidth: { xs: 'calc(100vw - 48px)', md: 920 },
                            }}
                          >
                            <Stack spacing={1.5}>
                              <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1}
                                sx={{
                                  alignItems: { sm: 'center' },
                                  justifyContent: 'space-between',
                                }}
                              >
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                  Nested Manifest &mdash; {shipment.trackingId} (
                                  {shipment.recipientName})
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Full Address: {fullAddressTooltip}
                                </Typography>
                              </Stack>

                              {shipment.status === 'Failed' && shipment.driverNote && (
                                <Alert severity="error" sx={{ py: 0.5 }}>
                                  <strong>Driver Failure Note:</strong> {shipment.driverNote}
                                </Alert>
                              )}

                              <TableContainer component={Paper} variant="outlined">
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
                                        <TableCell align="right">
                                          {formatCurrency(item.price)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                                          {formatCurrency(item.discountedTotal)}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </Stack>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                );
              })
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
