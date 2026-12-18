import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import { nextPayments, nextStatuses, totalOrder } from "../common/order-rules.js";
import Category from "../models/category-model.js";
import Menu from "../models/menu-model.js";
import Order from "../models/order-model.js";
import { recordChange } from "./audit.service.js";
import { emailRestaurant } from "./notification.service.js";
import { getStarsOfUser } from "./rating.service.js";

const toOrder = (order) => ({
  id: order._id.toString(),
  number: order._id.toString().slice(-6).toUpperCase(),
  customerName: order.customerName,
  email: order.email,
  phone: order.phone,
  items: order.items.map(({ menuItem, name, variant, unitPrice, quantity }) => ({
    itemId: menuItem.toString(),
    name,
    variant,
    unitPrice,
    quantity,
  })),
  subtotal: order.subtotal,
  tax: order.tax,
  total: order.total,
  status: order.status,
  paymentStatus: order.paymentStatus,
  paymentMethod: order.paymentMethod,
  paidAt: order.paidAt,
  nextStatuses: nextStatuses(order.status),
  nextPayments: nextPayments(order.paymentStatus, order.status),
  createdAt: order.createdAt,
});

// Prices always come from the database, never from the browser.
const toLine = (menu, { itemId, variant, quantity }) => {
  const item = menu.get(itemId.toLowerCase());
  if (!item) {
    throw new AppError("An item in your cart is no longer on the menu", 409);
  }
  if (!item.isAvailable) {
    throw new AppError(`${item.name} is not available right now`, 409);
  }

  let unitPrice = item.basePrice;
  if (item.variants.length > 0) {
    const option = item.variants.find((v) => v.name === variant);
    if (!option) {
      throw new AppError(`Please choose an option for ${item.name} again`, 409);
    }
    unitPrice = option.price;
  }

  if (!(unitPrice > 0)) {
    throw new AppError(`${item.name} has no price yet`, 409);
  }

  return {
    menuItem: item._id,
    name: item.name,
    variant: item.variants.length > 0 ? variant : "",
    unitPrice,
    taxRate: item.taxRate,
    quantity,
  };
};

export const createOrderService = async ({ items, ...details }, user) => {
  // Items of an inactive category are hidden, so they cannot be ordered either
  const hidden = await Category.distinct("_id", { isActive: false });
  const found = await Menu.find({
    _id: { $in: items.map((i) => i.itemId) },
    category: { $nin: hidden },
  }).select("name basePrice taxRate variants isAvailable");
  const menu = new Map(found.map((item) => [item._id.toString(), item]));
  const lines = items.map((line) => toLine(menu, line));

  const order = await Order.create({
    ...details,
    user: user._id,
    email: user.email,
    items: lines,
    ...totalOrder(lines),
  });

  const result = toOrder(order);
  await emailRestaurant("notifyOrders", `New order #${result.number}`, [
    `${result.customerName}, ${result.phone}`,
    ...result.items.map((i) => `${i.quantity} x ${i.name}${i.variant && ` (${i.variant})`}`),
    `Total: ${result.total} BDT`,
  ]);

  return result;
};

const findOrders = (filter) => Order.find(filter).sort({ createdAt: -1 }).limit(200);

// The newest 200
export const getOrdersService = async () => (await findOrders({})).map(toOrder);

// With "myStars": what the customer gave each food, or null
export const getMyOrdersService = async (userId) => {
  const [orders, stars] = await Promise.all([
    findOrders({ user: userId }),
    getStarsOfUser(userId),
  ]);

  return orders.map(toOrder).map((order) => ({
    ...order,
    items: order.items.map((item) => ({ ...item, myStars: stars.get(item.itemId) ?? null })),
  }));
};

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Invalid order id", 400);
};

const assertFound = (order) => {
  if (!order) throw new AppError("Order not found", 404);
};

const logOrder = (user, action, order, changes) =>
  recordChange(user, {
    action,
    entity: "Order",
    entityId: order.id,
    entityName: `#${order.number} ${order.customerName}`,
    changes,
  });

// Moves "status" or "paymentStatus" one allowed step forward.
const moveOrder = async (id, field, value, allowedFrom, user) => {
  assertValidId(id);

  const order = await Order.findById(id);
  assertFound(order);

  const from = order[field];
  if (!allowedFrom(order).includes(value)) {
    throw new AppError(`Cannot change ${from} to ${value}`, 409);
  }

  // Only update if nobody else changed the order in the meantime
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: order.status, paymentStatus: order.paymentStatus },
    { [field]: value, ...(value === "paid" && { paidAt: new Date() }) },
    { returnDocument: "after" },
  );
  if (!updated) {
    throw new AppError("This order was just changed. Please reload.", 409);
  }

  const result = toOrder(updated);
  await logOrder(user, "STATUS_CHANGE", result, [{ field, from, to: value }]);

  return result;
};

export const updateOrderStatusService = (id, status, user) =>
  moveOrder(id, "status", status, (o) => nextStatuses(o.status), user);

export const updatePaymentStatusService = (id, paymentStatus, user) =>
  moveOrder(
    id,
    "paymentStatus",
    paymentStatus,
    (o) => nextPayments(o.paymentStatus, o.status),
    user,
  );

export const deleteOrderService = async (id, user) => {
  assertValidId(id);

  const order = await Order.findByIdAndDelete(id);
  assertFound(order);

  const deleted = toOrder(order);
  await logOrder(user, "DELETE", deleted);

  return deleted;
};
