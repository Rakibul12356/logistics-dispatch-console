export type ShipmentStatus = 'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed';
export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface DummyUserAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company: {
    name: string;
  };
  address: DummyUserAddress;
}

export interface DummyUsersResponse {
  users: DummyUser[];
  total: number;
  skip: number;
  limit: number;
}

export interface DummyCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage: number;
  discountedTotal: number;
}

export interface DummyCart {
  id: number;
  userId: number;
  products: DummyCartProduct[];
  total: number;
  discountedTotal: number;
  totalProducts: number;
  totalQuantity: number;
}

export interface DummyCartsResponse {
  carts: DummyCart[];
  total: number;
  skip: number;
  limit: number;
}

export interface Shipment {
  id: string;
  trackingId: string;
  assignedDriverId: string | null;
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string;
  recipientName: string;
  companyName: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  manifest: DummyCartProduct[];
  codTotal: number;
}

export interface ShipmentsState {
  items: Shipment[];
  initialized: boolean;
}
