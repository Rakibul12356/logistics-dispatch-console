import ClearIcon from '@mui/icons-material/Clear';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import {
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './ShipmentNestedManifest';

interface ShipmentTableToolbarProps {
  filteredCount: number;
  totalCount: number;
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  cityFilter: string;
  cities: string[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onPriorityFilterChange: (value: string) => void;
  onCityFilterChange: (value: string) => void;
  onClearFilters: () => void;
  onResetSeed: () => void;
}

/**
 * Header, search input, and multi-filter controls for MasterShipmentTable.
 */
export function ShipmentTableToolbar({
  filteredCount,
  totalCount,
  searchQuery,
  statusFilter,
  priorityFilter,
  cityFilter,
  cities,
  hasActiveFilters,
  onSearchChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  onCityFilterChange,
  onClearFilters,
  onResetSeed,
}: ShipmentTableToolbarProps) {
  return (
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
            label={`${filteredCount} of ${totalCount}`}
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
              onClick={onClearFilters}
            >
              Clear Filters
            </Button>
          )}
          <Tooltip title="Re-fetch fresh seed data from DummyJSON">
            <Button
              size="small"
              variant="outlined"
              startIcon={<RestartAltIcon fontSize="small" />}
              onClick={onResetSeed}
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
          onChange={(e) => onSearchChange(e.target.value)}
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
                    onClick={() => onSearchChange('')}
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
              onChange={(e) => onStatusFilterChange(e.target.value)}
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
              onChange={(e) => onPriorityFilterChange(e.target.value)}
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
              onChange={(e) => onCityFilterChange(e.target.value)}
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
  );
}
