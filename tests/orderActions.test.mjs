import assert from "node:assert/strict";
import { test } from "node:test";
import { ORDER_ACTIONS, orderHint } from "../src/lib/orderActions.ts";

const order = (orderStatus, paymentMethod, paymentStatus) => ({
  orderStatus,
  paymentMethod,
  paymentStatus,
});

test("every status a manager can choose has wording for its dialog", () => {
  for (const status of [
    "confirmed",
    "processing",
    "ready_for_delivery",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]) {
    for (const key of ["label", "title", "description", "confirmLabel", "done"]) {
      assert.ok(ORDER_ACTIONS[status][key], `${status}.${key}`);
    }
  }
  assert.equal("pending" in ORDER_ACTIONS, false);
});

test("an unverified online order says it is waiting for the payment provider", () => {
  assert.match(orderHint(order("pending", "stripe", "unpaid")), /not verified yet/);
  assert.match(orderHint(order("pending", "stripe", "failed")), /not verified yet/);
  assert.equal(orderHint(order("pending", "stripe", "paid")), null);
  assert.equal(orderHint(order("cancelled", "stripe", "cancelled")), null);
});

test("cash is asked for only after delivery", () => {
  assert.match(orderHint(order("pending", "cod", "unpaid")), /when the order is delivered/);
  assert.match(orderHint(order("delivered", "cod", "unpaid")), /Confirm it once/);
  assert.equal(orderHint(order("delivered", "cod", "paid")), null);
  assert.equal(orderHint(order("cancelled", "cod", "unpaid")), null);
});
