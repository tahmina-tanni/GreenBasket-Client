export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  images: string[];
  unit: string;
  unitQuantity: number;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  discountPercent: number;
  stock: number;
  isActive: boolean;
}

export interface CartStore {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  deliveryCharge: number;
  status: string;
}

export interface CartItem {
  productId: string;
  storeId: string;
  quantity: number;
  addedAt: string;
  available: boolean;
  issues: string[];
  maxQuantity: number;
  product: CartProduct | null;
  store: CartStore | null;
  lineTotal: number;
  lineDiscount: number;
}

export interface CartSummary {
  itemCount: number;
  totalQuantity: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  hasIssues: boolean;
  isEmpty: boolean;
}

export interface CartView {
  id: string;
  user: string;
  store: CartStore | null;
  items: CartItem[];
  summary: CartSummary;
  updatedAt: string;
}

export type PaymentMethod = "cod" | "sslcommerz" | "stripe";

export interface DeliveryInfo {
  customerName: string;
  contactNumber: string;
  address: string;
}

export interface CheckoutInput {
  deliveryInfo: DeliveryInfo;
  paymentMethod: PaymentMethod;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  unitQuantity: number;
  price: number;
  discountPrice: number | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "cancelled" | "refunded";

/** Set only when a payment arrived after the order was cancelled. */
export type RefundStatus = "pending" | "refunded" | "manual_review";

export interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  store: { id: string; name: string; slug: string; city: string | null; phone: string | null };
  items: OrderItem[];
  deliveryInfo: DeliveryInfo;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: Array<{ status: OrderStatus; note: string | null; changedAt: string }>;
  paidAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutResult {
  order: Order;
  payment: {
    id: string;
    transactionId: string;
    amount: number;
    status: PaymentStatus;
    orderNumber: string;
    refundStatus?: RefundStatus | null;
  };
  checkout:
    | { method: "cod"; nextAction: "none" }
    | {
        method: "sslcommerz" | "stripe";
        nextAction: "redirect";
        gatewayUrl: string;
        sessionId?: string;
        expiresAt?: string | null;
      };
}

export interface PaymentOptionsResult {
  methods: {
    cod: boolean;
    sslcommerz: boolean;
    stripe: boolean;
  };
}

export interface PaymentStatusResult {
  payment: {
    id: string;
    transactionId: string;
    status: PaymentStatus;
    amount: number;
    orderNumber: string;
    failureReason: string | null;
    refundStatus?: RefundStatus | null;
    paidAt: string | null;
  };
  order: {
    id: string;
    orderNumber: string;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    total: number;
    paidAt: string | null;
  };
}
