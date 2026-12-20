import type { PaymentStatusResult, RefundStatus } from "@/types/commerce";

export const refundMessage: Record<RefundStatus, string> = {
  pending:
    "Your payment arrived after this order was cancelled. A full refund is being processed; you do not need to do anything.",
  refunded:
    "Your payment arrived after this order was cancelled, so it was refunded in full. Your bank may take a few days to show it.",
  manual_review:
    "Your payment arrived after this order was cancelled and the automatic refund did not complete. It has been flagged for review; please keep the transaction number below.",
};

const isPaid = ({ payment, order }: PaymentStatusResult) =>
  payment.status === "paid" || order.paymentStatus === "paid";

/** True once another status check cannot change what the page shows. */
export const isPaymentSettled = (result: PaymentStatusResult): boolean => {
  const { refundStatus, status } = result.payment;
  if (refundStatus) return refundStatus !== "pending";
  return isPaid(result) || status !== "unpaid";
};

/**
 * Text for the payment result page. The server's payment state always wins; the redirect status in
 * the URL is only used while the payment is still unpaid.
 */
export const getPaymentResultContent = (
  redirectStatus: string | null,
  result: PaymentStatusResult,
): { tone: "success" | "warning"; heading: string; message: string } => {
  const { payment, order } = result;
  const warning = (heading: string, message: string) =>
    ({ tone: "warning", heading, message }) as const;

  if (payment.refundStatus) {
    const heading = {
      pending: "Refund in progress",
      refunded: "Payment refunded",
      manual_review: "Refund needs review",
    }[payment.refundStatus];
    return warning(heading, refundMessage[payment.refundStatus]);
  }
  if (isPaid(result)) {
    return {
      tone: "success",
      heading: "Payment confirmed",
      message: "Your payment was verified server-side and your cart was cleared.",
    };
  }
  if (redirectStatus === "success" && payment.status === "cancelled") {
    return warning(
      "Order cancelled",
      "This order was cancelled before a payment was verified. If you completed the payment, it will be refunded in full.",
    );
  }
  if (redirectStatus === "success" && payment.status !== "failed") {
    return warning(
      "Confirming your payment",
      "You returned from the payment page. The final status appears after the signed webhook is received — please do not submit the order again.",
    );
  }
  if (redirectStatus === "cancelled" || payment.status === "cancelled") {
    return warning(
      "Payment cancelled",
      order.orderStatus === "cancelled"
        ? "No verified payment was recorded, and this order is cancelled."
        : "No verified payment was recorded for this checkout. The order is still unpaid; you can cancel it from My Orders.",
    );
  }
  return warning(
    "Payment not confirmed",
    payment.failureReason || "No verified payment was recorded for this transaction.",
  );
};
