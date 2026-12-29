import { Stack } from '@mui/material';
import { DispatchBoard } from './components/DispatchBoard';
import { MasterShipmentTable } from './components/MasterShipmentTable';

export function AdminPage() {
  return (
    <Stack spacing={3}>
      <DispatchBoard />
      <MasterShipmentTable />
    </Stack>
  );
}
