import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  Collapse,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '@/features/shipments/types/shipment.types';
import {
  formatCurrency,
  formatManifestSummary,
} from '@/features/shipments/utils/shipmentMapper';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  STATUS_SELECT_COLORS,
  ShipmentNestedManifest,
} from './ShipmentNestedManifest';

interface MobileShipmentCardsProps {
  shipments: Shipment[];
  expandedRowIds: Record<string, boolean>;
  hasActiveFilters: boolean;
  onToggleExpand: (shipmentId: string) => void;
  onPriorityChange: (shipment: Shipment, nextPriority: ShipmentPriority) => void;
  onStatusChange: (shipment: Shipment, nextStatus: ShipmentStatus) => void;
  onOpenCart: (shipmentId: string) => void;
  onClearFilters: () => void;
}

/**
 * Mobile-friendly card layout (< md) for the Master Shipment Table.
 */
export function MobileShipmentCards({
  shipments,
  expandedRowIds,
  hasActiveFilters,
  onToggleExpand,
  onPriorityChange,
  onStatusChange,
  onOpenCart,
  onClearFilters,
}: MobileShipmentCardsProps) {
  if (shipments.length === 0) {
    return (
      <Box
        sx={{ display: { xs: 'block', md: 'none' }, py: 5, textAlign: 'center' }}
        className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4"
      >
        <Typography variant="body2" color="text.secondary" gutterBottom>
          No shipments match the active search or filters.
        </Typography>
        {hasActiveFilters && (
          <Button size="small" onClick={onClearFilters}>
            Reset Filters
          </Button>
        )}
      </Box>
    );
  }

  return (
    <Stack spacing={1.75} sx={{ display: { xs: 'flex', md: 'none' } }}>
      {shipments.map((shipment) => {
        const isExpanded = Boolean(expandedRowIds[shipment.id]);
        const fullAddress = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;

        return (
          <Paper
            key={shipment.id}
            variant="outlined"
            sx={{ borderColor: '#e2e8f0', overflow: 'hidden' }}
          >
            <Box sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                {/* Header: Tracking ID + COD Total */}
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
                >
                  <Box className="min-w-0 flex-1">
                    <Typography
                      variant="subtitle2"
                      color="primary"
                      onClick={() => onToggleExpand(shipment.id)}
                      sx={{ fontWeight: 700, cursor: 'pointer' }}
                    >
                      {shipment.trackingId}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {shipment.recipientName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {shipment.companyName}
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      COD Total
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {formatCurrency(shipment.codTotal)}
                    </Typography>
                  </Box>
                </Stack>

                {/* Contact & Address */}
                <Box className="rounded-lg bg-slate-50 px-3 py-2">
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {fullAddress}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mt: 0.25 }}
                  >
                    Phone: {shipment.phone}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.primary"
                    sx={{
                      mt: 0.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {formatManifestSummary(shipment)}
                  </Typography>
                </Box>

                {/* Inline Priority & Status Controls */}
                <Grid container spacing={1.25}>
                  <Grid size={{ xs: 6 }}>
                    <FormControl size="small" fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        label="Priority"
                        value={shipment.priority}
                        onChange={(e) =>
                          onPriorityChange(shipment, e.target.value as ShipmentPriority)
                        }
                        sx={{ fontSize: '0.8125rem' }}
                      >
                        {PRIORITY_OPTIONS.map((priority) => (
                          <MenuItem key={priority} value={priority}>
                            {priority}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <FormControl size="small" fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        label="Status"
                        value={shipment.status}
                        onChange={(e) =>
                          onStatusChange(shipment, e.target.value as ShipmentStatus)
                        }
                        sx={{
                          fontSize: '0.8125rem',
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
                    </FormControl>
                  </Grid>
                </Grid>

                {/* Footer Actions */}
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    onClick={() => onToggleExpand(shipment.id)}
                    endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    sx={{ px: 1 }}
                  >
                    Manifest ({shipment.manifest.length})
                  </Button>

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                    onClick={() => onOpenCart(shipment.id)}
                  >
                    View Cart
                  </Button>
                </Stack>
              </Stack>
            </Box>

            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
              <Divider />
              <Box sx={{ p: 1.5, bgcolor: '#f8fafc' }}>
                <ShipmentNestedManifest shipment={shipment} showHeader={false} />
              </Box>
            </Collapse>
          </Paper>
        );
      })}
    </Stack>
  );
}
