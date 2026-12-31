export interface MenuCategory {
  id: number;
  name: string;
  displayOrder: number;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVegetarian: boolean;
  isAvailable: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface DiningTable {
  id: number;
  tableNumber: string;
  capacity: number;
  locationZone: string;
  isActive: boolean;
}

export type ReservationStatus =
  | "Pending"
  | "Confirmed"
  | "Seated"
  | "Completed"
  | "Cancelled";
export type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Completed"
  | "Cancelled";

export interface Reservation {
  id: number;
  bookingCode: string;
  diningTableId: number;
  tableNumber: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  reservationDate: string;
  timeSlot: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface OrderItem {
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderCode: string;
  guestName: string;
  guestPhone: string;
  diningTableId: number | null;
  tableNumber: string | null;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface PagedResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  items: T[];
}

export interface DashboardSummary {
  todaysReservations: number;
  pendingOrders: number;
  todaysRevenue: number;
  activeTables: number;
  availableMenuItems: number;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  email: string;
  roles: string[];
}

export interface ApiError {
  message?: string;
  errors?: Record<string, string[]>;
}
