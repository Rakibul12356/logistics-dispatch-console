import { useMemo, useState } from 'react';
import ClearIcon from '@mui/icons-material/Clear';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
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
import {
  selectAllShipments,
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
  const shipments = useAppSelector(selectAllShipments);
  const cities = useAppSelector(selectUniqueCities);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);

  const selectedShipment = useMemo(
    () => shipments.find((s) => s.id === selectedShipmentId) ?? null,
    [shipments, selectedShipmentId],
  );

  const filteredShipments = useMemo(() => {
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
  }, [shipments, searchQuery, statusFilter, priorityFilter, cityFilter]);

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
                onClick={() => dispatch(seedShipments({ forceRefresh: true }))}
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
            <FormControl size="small" sx={{ minWidth: 155 }}>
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

            <FormControl size="small" sx={{ minWidth: 140 }}>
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

            <FormControl size="small" sx={{ minWidth: 160 }}>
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

      {/* Horizontally Scrollable Table with Sticky Pinned Columns & Strict Overflow Discipline */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          maxHeight: 540,
          overflowX: 'auto',
          borderColor: '#e2e8f0',
        }}
      >
        <Table stickyHeader size="small" sx={{ minWidth: 1280 }}>
          <TableHead>
            <TableRow>
              {/* Sticky Left Column Header */}
              <TableCell
                sx={{
                  position: 'sticky',
                  left: 0,
                  zIndex: 4,
                  minWidth: 128,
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
                  minWidth: 120,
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

                return (
                  <TableRow
                    key={shipment.id}
                    hover
                    sx={{
                      '&:hover td': { bgcolor: '#f8fafc' },
                    }}
                  >
                    {/* 1. Sticky Left: Tracking ID */}
                    <TableCell
                      sx={{
                        position: 'sticky',
                        left: 0,
                        zIndex: 2,
                        bgcolor: '#ffffff',
                        borderRight: '1px solid #e2e8f0',
                        boxShadow: '2px 0 4px rgba(15, 23, 42, 0.04)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="primary"
                        onClick={() => setSelectedShipmentId(shipment.id)}
                        sx={{
                          fontWeight: 700,
                          cursor: 'pointer',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {shipment.trackingId}
                      </Typography>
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

                    {/* 6. Parcel Manifest Summary (Truncated + Tooltip) */}
                    <TableCell sx={{ maxWidth: 250 }}>
                      <Tooltip
                        arrow
                        placement="top"
                        title={
                          <Box className="space-y-0.5 p-0.5">
                            {shipment.manifest.map((item) => (
                              <Typography key={item.id} variant="caption" sx={{ display: 'block' }}>
                                &bull; {item.title} (&times;{item.quantity}) &mdash;{' '}
                                {formatCurrency(item.discountedTotal)}
                              </Typography>
                            ))}
                          </Box>
                        }
                      >
                        <Typography variant="body2" noWrap>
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
                        onChange={(e) =>
                          dispatch(
                            updateShipmentPriority({
                              shipmentId: shipment.id,
                              priority: e.target.value as ShipmentPriority,
                            }),
                          )
                        }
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
                        onChange={(e) =>
                          dispatch(
                            updateShipmentStatus({
                              shipmentId: shipment.id,
                              status: e.target.value as ShipmentStatus,
                            }),
                          )
                        }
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
                        bgcolor: '#ffffff',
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
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ShipmentCartDialog
        shipment={selectedShipment}
        onClose={() => setSelectedShipmentId(null)}
      />
    </Paper>
  );
}
