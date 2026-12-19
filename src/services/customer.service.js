import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import { roundMoney } from "../common/order-rules.js";
import Order from "../models/order-model.js";
import User from "../models/user-model.js";
import { recordChange } from "./audit.service.js";
import { createUser, deleteUser, endSessions, setPassword, toPublicUser } from "./auth.service.js";

// Admin accounts are not customers, so nothing here can touch them.
const CUSTOMERS = { role: { $ne: "admin" } };

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Invalid customer id", 400);
};

const assertFound = (customer) => {
  if (!customer) throw new AppError("Customer not found", 404);
};

const logCustomer = (user, action, customer, changes) =>
  recordChange(user, {
    action,
    entity: "Customer",
    entityId: customer.id,
    entityName: `${customer.first_name} ${customer.last_name}`,
    changes,
  });

export const getCustomersService = async () => {
  const [customers, totals] = await Promise.all([
    User.find(CUSTOMERS).sort({ createdAt: -1 }),
    Order.aggregate([
      { $match: { user: { $ne: null }, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: "$user",
          orders: { $sum: 1 },
          spent: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] } },
        },
      },
    ]),
  ]);
  const byUser = new Map(totals.map((total) => [total._id.toString(), total]));

  return customers.map((customer) => {
    const { orders = 0, spent = 0 } = byUser.get(customer._id.toString()) ?? {};
    return { ...toPublicUser(customer), orders, spent: roundMoney(spent) };
  });
};

export const createCustomerService = async (data, user) => {
  const customer = toPublicUser(await createUser(data));
  await logCustomer(user, "CREATE", customer);
  return customer;
};

export const updateCustomerService = async (id, { is_active }, user) => {
  assertValidId(id);

  const before = await User.findOneAndUpdate({ _id: id, ...CUSTOMERS }, { is_active });
  assertFound(before);
  if (!is_active) await endSessions(id);

  const customer = { ...toPublicUser(before), is_active };
  if (before.is_active !== is_active) {
    await logCustomer(user, "UPDATE", customer, [
      { field: "is_active", from: before.is_active, to: is_active },
    ]);
  }

  return customer;
};

export const resetCustomerPasswordService = async (id, { new_password }, user) => {
  assertValidId(id);

  const customer = await User.findOne({ _id: id, ...CUSTOMERS });
  assertFound(customer);
  await setPassword(customer._id, new_password);

  const result = toPublicUser(customer);
  await logCustomer(user, "UPDATE", result, [
    { field: "password", from: "old password", to: "new password" },
  ]);

  return result;
};

// Their orders stay, so the sales numbers do not change.
export const deleteCustomerService = async (id, user) => {
  assertValidId(id);

  const customer = await deleteUser({ _id: id, ...CUSTOMERS });
  assertFound(customer);

  const deleted = toPublicUser(customer);
  await logCustomer(user, "DELETE", deleted);

  return deleted;
};
