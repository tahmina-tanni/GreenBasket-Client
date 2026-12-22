import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/commerce";

export interface OrderAction {
  /** The button on the order page. */
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  done: string;
}

/** Wording for each step the API offers; which steps are allowed is decided by the API alone. */
export const ORDER_ACTIONS: Record<Exclude<OrderStatus, "pending">, OrderAction> = {
  confirmed: {
    label: "Confirm order",
    title: "Confirm this order?",
    description: "The customer sees that your store has accepted the order.",
    confirmLabel: "Confirm order",
    done: "Order confirmed.",
  },
  processing: {
    label: "Start processing",
    title: "Start processing?",
    description: "Use this when you begin packing the items.",
    confirmLabel: "Start processing",
    done: "Order is being processed.",
  },
  ready_for_delivery: {
    label: "Ready for delivery",
    title: "Mark as ready for delivery?",
    description: "The order is packed and waiting for pickup. It can no longer be cancelled.",
    confirmLabel: "Mark as ready",
    done: "Order is ready for delivery.",
  },
  out_for_delivery: {
    label: "Out for delivery",
    title: "Send out for delivery?",
    description: "The order has left your store. It can no longer be cancelled.",
    confirmLabel: "Send out",
    done: "Order is out for delivery.",
  },
  delivered: {
    label: "Mark as delivered",
    title: "Mark as delivered?",
    description: "Only do this once the customer has the items. It cannot be undone.",
    confirmLabel: "Mark as delivered",
    done: "Order delivered.",
  },
  cancelled: {
    label: "Cancel order",
    title: "Cancel this order?",
    description:
      "The items go back into stock and the customer sees the order as cancelled. It cannot be undone.",
    confirmLabel: "Cancel order",
    done: "Order cancelled.",
  },
};

/** Explains what an order is waiting for, or null when the buttons speak for themselves. */
export const orderHint = (order: {
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
}): string | null => {
  const open = order.orderStatus !== "delivered" && order.orderStatus !== "cancelled";
  if (open && order.paymentMethod !== "cod" && order.paymentStatus !== "paid") {
    return "The online payment is not verified yet. You can prepare this order once the payment provider confirms it.";
  }
  if (order.paymentMethod !== "cod" || order.paymentStatus !== "unpaid") return null;
  if (order.orderStatus === "delivered") {
    return "Delivered, but the cash is not recorded yet. Confirm it once you have received it.";
  }
  return open ? "Cash on delivery: collect the total when the order is delivered." : null;
};
