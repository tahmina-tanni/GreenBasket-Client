import type { Order, OrderStatus, PaymentMethod, PaymentStatus, RefundStatus } from "./commerce";

/** Dashboard types mirroring the GreenBasket API's analytics module. */

export interface StatusCount<S extends string> {
  status: S;
  count: number;
}

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  store: { id: string; name: string } | null;
  itemCount: number;
  total: number;
  currency: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

/** One order of the manager's own store, with the steps the API allows next. */
export interface StoreOrderDetails {
  order: Omit<Order, "customer">;
  payment: {
    transactionId: string;
    amount: number;
    currency: string;
    method: PaymentMethod;
    status: PaymentStatus;
    refundStatus: RefundStatus | null;
    paidAt: string | null;
    /** The manager who confirmed a cash payment. */
    collectedBy: string | null;
  } | null;
  actions: {
    nextStatuses: Exclude<OrderStatus, "pending">[];
    canCollectPayment: boolean;
  };
}

export interface TransactionRow {
  id: string;
  transactionId: string;
  orderNumber: string;
  customerName: string;
  store: { id: string; name: string } | null;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  refundStatus: RefundStatus | null;
  paidAt: string | null;
  createdAt: string;
}

export interface RevenueDay {
  /** Calendar day in Asia/Dhaka, as YYYY-MM-DD. */
  date: string;
  amount: number;
  payments: number;
}

/** Figures shared by the platform (admin) and single-store (manager) overviews. */
export interface SalesOverview {
  products: { total: number; active: number; lowStock: number; outOfStock: number };
  orders: { total: number; byStatus: StatusCount<OrderStatus>[] };
  payments: { total: number; byStatus: StatusCount<PaymentStatus>[] };
  revenue: {
    totals: { currency: string; amount: number; payments: number }[];
    daily: { currency: string; days: RevenueDay[] };
  };
  recentOrders: AdminOrderRow[];
  recentTransactions: TransactionRow[];
}

export interface AdminOverview extends SalesOverview {
  users: {
    total: number;
    customers: number;
    managers: number;
    admins: number;
    inactive: number;
  };
  stores: { total: number; active: number; unassigned: number };
  categories: { total: number; active: number };
}

export interface ManagerOverview extends SalesOverview {
  store: { id: string; name: string; status: "active" | "inactive" };
}

export interface CustomerOverview {
  orders: {
    total: number;
    /** Placed but not yet delivered or cancelled. */
    pending: number;
    delivered: number;
    cancelled: number;
    byStatus: StatusCount<OrderStatus>[];
  };
  recentOrders: AdminOrderRow[];
}

export interface ManagerAccount {
  id: string;
  name: string;
  email: string;
  status: "active" | "inactive";
  lastLoginAt: string | null;
  createdAt: string;
  store: { id: string; name: string; status: "active" | "inactive" } | null;
}

export interface AssignableManager {
  id: string;
  name: string;
  email: string;
  store: { id: string; name: string } | null;
}
