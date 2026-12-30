import { Fragment, type MouseEvent } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  Collapse,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TableCell,
  TableRow,
  Tooltip,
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

interface ShipmentTableRowProps {
  shipment: Shipment;
  isExpanded: boolean;
  onToggleExpand: (shipmentId: string) => void;
  onOpenManifestPopover: (e: MouseEvent<HTMLElement>, shipment: Shipment) => void;
  onPriorityChange: (shipment: Shipment, nextPriority: ShipmentPriority) => void;
  onStatusChange: (shipment: Shipment, nextStatus: ShipmentStatus) => void;
  onOpenCart: (shipmentId: string) => void;
}

/**
 * Single shipment table row with sticky desktop columns, inline editors, and expandable manifest.
 */
export function ShipmentTableRow({
  shipment,
  isExpanded,
  onToggleExpand,
  onOpenManifestPopover,
  onPriorityChange,
  onStatusChange,
  onOpenCart,
}: ShipmentTableRowProps) {
  const manifestSummary = formatManifestSummary(shipment);
  const fullAddressTooltip = `${shipment.streetAddress}, ${shipment.city}, ${shipment.state} ${shipment.postalCode}`;

  return (
    <Fragment>
      <TableRow
        hover
        sx={{
          '&:hover td': { bgcolor: '#f8fafc' },
        }}
      >
        {/* 1. Sticky Left on Desktop: Expand Toggle + Tracking ID */}
        <TableCell
          sx={{
            position: { xs: 'static', md: 'sticky' },
            left: { xs: 'auto', md: 0 },
            zIndex: { xs: 'auto', md: 2 },
            bgcolor: isExpanded ? '#f8fafc' : '#ffffff',
            borderRight: { xs: 'none', md: '1px solid #e2e8f0' },
            boxShadow: { xs: 'none', md: '2px 0 4px rgba(15, 23, 42, 0.04)' },
            whiteSpace: 'nowrap',
          }}
        >
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <Tooltip title={isExpanded ? 'Collapse details' : 'Expand nested manifest'}>
              <IconButton
                size="small"
                aria-label={`Toggle details for ${shipment.trackingId}`}
                onClick={() => onToggleExpand(shipment.id)}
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
              onClick={() => onToggleExpand(shipment.id)}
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
              onClick={(e) => onOpenManifestPopover(e, shipment)}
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
            onChange={(e) =>
              onPriorityChange(shipment, e.target.value as ShipmentPriority)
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
              onStatusChange(shipment, e.target.value as ShipmentStatus)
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

        {/* 10. Sticky Right on Desktop: Actions */}
        <TableCell
          align="center"
          sx={{
            position: { xs: 'static', md: 'sticky' },
            right: { xs: 'auto', md: 0 },
            zIndex: { xs: 'auto', md: 2 },
            bgcolor: isExpanded ? '#f8fafc' : '#ffffff',
            borderLeft: { xs: 'none', md: '1px solid #e2e8f0' },
            boxShadow: { xs: 'none', md: '-2px 0 4px rgba(15, 23, 42, 0.04)' },
            whiteSpace: 'nowrap',
          }}
        >
          <Button
            size="small"
            variant="outlined"
            startIcon={<VisibilityOutlinedIcon fontSize="small" />}
            onClick={() => onOpenCart(shipment.id)}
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
            p: 0,
            borderBottom: isExpanded ? '1px solid #e2e8f0' : 0,
            bgcolor: '#f8fafc',
          }}
        >
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <Box
              sx={{
                boxSizing: 'border-box',
                p: { xs: 1.5, md: 2 },
                position: 'sticky',
                left: 0,
                width: '100%',
                maxWidth: {
                  xs: 'calc(100vw - 60px)',
                  sm: 'calc(100vw - 84px)',
                  md: 920,
                },
              }}
            >
              <ShipmentNestedManifest shipment={shipment} />
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </Fragment>
  );
}
