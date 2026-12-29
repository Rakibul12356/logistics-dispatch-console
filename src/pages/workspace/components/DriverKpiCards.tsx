import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Box, Grid, Paper, Stack, Typography } from '@mui/material';
import { useAppSelector } from '@/app/hooks';
import { selectDriverKpis } from '@/features/shipments/selectors/shipmentsSelectors';
import { formatCurrency } from '@/features/shipments/utils/shipmentMapper';

export function DriverKpiCards() {
  const { assignedStopsCount, completedDeliveries, remainingCodCash } =
    useAppSelector(selectDriverKpis);

  const cards = [
    {
      label: 'ASSIGNED STOPS',
      value: String(assignedStopsCount),
      icon: <LocalShippingOutlinedIcon sx={{ color: '#1d4ed8' }} />,
      iconBg: '#eff6ff',
      valueColor: '#0f172a',
    },
    {
      label: 'COMPLETED DELIVERIES',
      value: `${completedDeliveries}/${assignedStopsCount}`,
      icon: <CheckCircleOutlineOutlinedIcon sx={{ color: '#047857' }} />,
      iconBg: '#ecfdf5',
      valueColor: '#047857',
    },
    {
      label: 'REMAINING COD CASH',
      value: formatCurrency(remainingCodCash),
      icon: <AttachMoneyOutlinedIcon sx={{ color: '#b45309' }} />,
      iconBg: '#fffbeb',
      valueColor: '#0f172a',
    },
  ];

  return (
    <Grid container spacing={2.5}>
      {cards.map((card) => (
        <Grid key={card.label} size={{ xs: 12, sm: 4 }}>
          <Paper
            variant="outlined"
            className="border-slate-200 p-4 transition-shadow hover:shadow-xs"
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Box
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                sx={{ bgcolor: card.iconBg }}
              >
                {card.icon}
              </Box>
              <Box className="min-w-0">
                <Typography
                  variant="caption"
                  color="text.secondary"
                  className="tracking-wide"
                  sx={{ fontWeight: 700 }}
                >
                  {card.label}
                </Typography>
                <Typography variant="h5" sx={{ color: card.valueColor, fontWeight: 700 }}>
                  {card.value}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}
