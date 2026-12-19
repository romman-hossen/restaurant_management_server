import assert from "node:assert/strict";
import { test } from "node:test";
import { monthSpans, startOfToday } from "../src/common/dates.js";
import { growth } from "../src/common/growth.js";
import { nextPayments, nextStatuses, totalOrder } from "../src/common/order-rules.js";

test("an order adds tax per line and rounds to paisa", () => {
  const totals = totalOrder([
    { unitPrice: 99.99, taxRate: 5, quantity: 3 },
    { unitPrice: 50, taxRate: 0, quantity: 1 },
  ]);

  assert.deepEqual(totals, { subtotal: 349.97, tax: 15, total: 364.97 });
});

test("a finished order cannot move again", () => {
  assert.deepEqual(nextStatuses("pending"), ["confirmed", "cancelled"]);
  assert.deepEqual(nextStatuses("completed"), []);
  assert.deepEqual(nextPayments("refunded"), []);
  assert.deepEqual(nextPayments("unpaid", "cancelled"), []);
  assert.deepEqual(nextPayments("paid", "cancelled"), ["refunded"]);
});

test("a failed payment can be tried again", () => {
  assert.deepEqual(nextPayments("unpaid"), ["paid", "failed"]);
  assert.deepEqual(nextPayments("failed"), ["paid"]);
  assert.deepEqual(nextPayments("failed", "cancelled"), []);
});

test("a month is compared with the same days of last month", () => {
  const { current, last } = monthSpans(Date.parse("2027-01-10T06:00:00Z"));
  assert.equal(current.$gte.toISOString(), "2026-12-31T18:00:00.000Z");
  assert.equal(last.$gte.toISOString(), "2026-11-30T18:00:00.000Z");
  assert.equal(last.$lt.toISOString(), "2026-12-10T06:00:00.000Z");

  const march = monthSpans(Date.parse("2026-03-31T06:00:00Z"));
  assert.deepEqual(march.last.$lt, march.current.$gte);
});

test("growth is a percentage, or nothing when last month was empty", () => {
  assert.equal(growth(100, 112), 12);
  assert.equal(growth(4, 1), -75);
  assert.equal(growth(0, 5), null);
});

test("today starts at midnight in Bangladesh", () => {
  const lateEvening = Date.parse("2026-12-17T19:00:00Z"); // already the 18th in Dhaka

  assert.equal(startOfToday(lateEvening).toISOString(), "2026-12-17T18:00:00.000Z");
});

test("half a paisa is rounded up", () => {
  const { tax, total } = totalOrder([{ unitPrice: 14.5, taxRate: 15, quantity: 1 }]);

  assert.equal(tax, 2.18); // exactly 2.175
  assert.equal(total, 16.68);
});
