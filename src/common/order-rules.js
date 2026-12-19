// The rules of an order: how it is priced and how its status may move.
const NEXT_STATUS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const NEXT_PAYMENT = {
  unpaid: ["paid", "failed"],
  failed: ["paid"],
  paid: ["refunded"],
  refunded: [],
};

export const ORDER_STATUSES = Object.keys(NEXT_STATUS);
export const PAYMENT_STATUSES = Object.keys(NEXT_PAYMENT);
export const PAYMENT_METHODS = ["cash", "bkash", "nagad", "card"];

export const nextStatuses = (status) => NEXT_STATUS[status] ?? [];
// A cancelled order was never served, so a refund is all that can still happen.
export const nextPayments = (paymentStatus, orderStatus) =>
  (NEXT_PAYMENT[paymentStatus] ?? []).filter(
    (next) => next === "refunded" || orderStatus !== "cancelled",
  );

// toFixed first: 2.175 is kept as 2.17499999..., which would round down
export const roundMoney = (amount) => Math.round(Number((amount * 100).toFixed(6))) / 100;

export const totalOrder = (lines) => {
  let subtotal = 0;
  let tax = 0;

  for (const { unitPrice, taxRate, quantity } of lines) {
    const amount = unitPrice * quantity;
    subtotal += amount;
    tax += (amount * taxRate) / 100;
  }

  subtotal = roundMoney(subtotal);
  tax = roundMoney(tax);

  return { subtotal, tax, total: roundMoney(subtotal + tax) };
};
