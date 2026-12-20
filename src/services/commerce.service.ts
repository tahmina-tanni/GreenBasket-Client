import { api } from "@/lib/api/client";
import type {
  CartView,
  CheckoutInput,
  CheckoutResult,
  Order,
  PaymentOptionsResult,
  PaymentStatusResult,
  RefundStatus,
} from "@/types/commerce";

type Options = { signal?: AbortSignal };

export const cartService = {
  get: ({ signal }: Options = {}) => api.get<{ cart: CartView }>("/customer/cart", { signal }),

  add: (productId: string, quantity = 1, { signal }: Options = {}) =>
    api.post<{ cart: CartView }>("/customer/cart", { productId, quantity }, { signal }),

  update: (productId: string, quantity: number, { signal }: Options = {}) =>
    api.patch<{ cart: CartView }>(
      `/customer/cart/${encodeURIComponent(productId)}`,
      { quantity },
      { signal },
    ),

  remove: (productId: string, { signal }: Options = {}) =>
    api.delete<{ cart: CartView }>(`/customer/cart/${encodeURIComponent(productId)}`, { signal }),

  clear: ({ signal }: Options = {}) => api.delete<{ cart: CartView }>("/customer/cart", { signal }),
};

export const orderService = {
  checkout: (input: CheckoutInput, { signal }: Options = {}) =>
    api.post<CheckoutResult>("/customer/orders/checkout", input, { signal }),

  list: (page = 1, limit = 10, { signal }: Options = {}) =>
    api.get<{ orders: Order[] }>(`/customer/orders?page=${page}&limit=${limit}`, { signal }),

  get: (id: string, { signal }: Options = {}) =>
    api.get<{
      order: Order;
      payment: { transactionId: string; status: string; refundStatus?: RefundStatus | null } | null;
    }>(`/customer/orders/${encodeURIComponent(id)}`, { signal }),

  cancel: (id: string, { signal }: Options = {}) =>
    api.post<{ order: Order }>(`/customer/orders/${encodeURIComponent(id)}/cancel`, undefined, {
      signal,
    }),
};

export const paymentService = {
  options: ({ signal }: Options = {}) =>
    api.get<PaymentOptionsResult>("/payments/options", { signal }),

  status: (transactionId: string, { signal }: Options = {}) =>
    api.get<PaymentStatusResult>(`/customer/payments/${encodeURIComponent(transactionId)}`, {
      signal,
    }),
};
