import assert from "node:assert/strict";
import { test } from "node:test";
import { getPaymentResultContent, isPaymentSettled } from "../src/lib/paymentResult.ts";

const result = (payment = {}, order = {}) => ({
  payment: { status: "unpaid", failureReason: null, refundStatus: null, ...payment },
  order: { orderStatus: "pending", paymentStatus: "unpaid", ...order },
});

test("the cancel redirect shows the cancellation message, not a generic failure", () => {
  const open = getPaymentResultContent("cancelled", result());
  assert.equal(open.heading, "Payment cancelled");
  assert.match(open.message, /still unpaid; you can cancel it/);

  const closed = getPaymentResultContent(
    "cancelled",
    result({ status: "cancelled" }, { orderStatus: "cancelled" }),
  );
  assert.equal(closed.heading, "Payment cancelled");
  assert.match(closed.message, /this order is cancelled/);
});

test("the server's payment state wins over the redirect status", () => {
  assert.equal(getPaymentResultContent("cancelled", result({ status: "paid" })).tone, "success");
  const unverified = getPaymentResultContent("success", result());
  assert.equal(unverified.heading, "Confirming your payment");
  assert.equal(unverified.tone, "warning");
  assert.equal(
    getPaymentResultContent("failed", result({ status: "failed" })).heading,
    "Payment not confirmed",
  );
});

test("a late payment on a cancelled order is never shown as confirmed", () => {
  const cancelled = { orderStatus: "cancelled", paymentStatus: "cancelled" };
  const headings = { pending: /in progress/, refunded: /refunded/, manual_review: /needs review/ };
  for (const [refundStatus, heading] of Object.entries(headings)) {
    const content = getPaymentResultContent(
      "success",
      result({ status: "cancelled", refundStatus }, cancelled),
    );
    assert.equal(content.tone, "warning");
    assert.match(content.heading, heading);
  }
  assert.match(
    getPaymentResultContent("success", result({ status: "cancelled" }, cancelled)).message,
    /will be refunded/,
  );
});

test("polling continues only while the outcome can change", () => {
  assert.equal(isPaymentSettled(result()), false);
  assert.equal(isPaymentSettled(result({ status: "cancelled", refundStatus: "pending" })), false);
  for (const status of ["paid", "failed", "cancelled", "refunded"]) {
    assert.equal(isPaymentSettled(result({ status })), true);
  }
});
