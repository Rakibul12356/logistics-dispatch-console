import type {
  DummyCart,
  DummyUser,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../types/shipment.types';

export const DEFAULT_DRIVER_ID = 'driver-1';
export const DEFAULT_DRIVER_EMAIL = 'driver@dispatch.demo';

const PRIORITIES: ShipmentPriority[] = ['Express', 'Standard', 'Fragile'];

/**
 * Merges DummyJSON carts (20) 1-to-1 with DummyJSON users (25) and augments
 * each record with dispatch tracking, priority, status, and route fields.
 */
export function buildInitialShipments(
  users: DummyUser[],
  carts: DummyCart[],
): Shipment[] {
  const usedUserIds = new Set<number>();
  const userById = new Map(users.map((u) => [u.id, u]));

  return carts.map((cart, index) => {
    let matchedUser = userById.get(cart.userId);
    if (!matchedUser || usedUserIds.has(matchedUser.id)) {
      matchedUser = users.find((u) => !usedUserIds.has(u.id)) ?? users[index % users.length];
    }
    usedUserIds.add(matchedUser.id);

    const isPreAssigned = index < 3;
    let status: ShipmentStatus = 'Unassigned';
    if (index === 0) status = 'Delivered';
    else if (isPreAssigned) status = 'Out for Delivery';

    return {
      id: `ship-${cart.id}`,
      trackingId: `TRK-${1001 + index}`,
      assignedDriverId: isPreAssigned ? DEFAULT_DRIVER_ID : null,
      routeOrder: isPreAssigned ? index + 1 : 0,
      status,
      priority: PRIORITIES[index % PRIORITIES.length],
      driverNote: '',
      recipientName: `${matchedUser.firstName} ${matchedUser.lastName}`,
      companyName: matchedUser.company?.name || 'Independent Recipient',
      phone: matchedUser.phone,
      streetAddress: matchedUser.address.address,
      city: matchedUser.address.city,
      state: matchedUser.address.state,
      postalCode: matchedUser.address.postalCode,
      manifest: cart.products,
      codTotal: Number(cart.discountedTotal.toFixed(2)),
    };
  });
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatManifestSummary(shipment: Shipment): string {
  const count = shipment.manifest.length;
  const titles = shipment.manifest.map((item) => item.title).join(', ');
  return `${count} ${count === 1 ? 'item' : 'items'}: ${titles}`;
}
