import { localNow, monthSpans, startOfToday } from "../common/dates.js";
import { growth } from "../common/growth.js";
import { ORDER_STATUSES, roundMoney } from "../common/order-rules.js";
import AuditLog from "../models/audit-log-model.js";
import Menu from "../models/menu-model.js";
import Order from "../models/order-model.js";
import Reservation from "../models/reservation-model.js";
import User from "../models/user-model.js";

// Paid orders of one year, added up per month. Always 12 numbers.
const getMonthlyRevenue = async (year) => {
  const rows = await Order.aggregate([
    {
      $match: {
        paymentStatus: "paid",
        createdAt: {
          $gte: new Date(`${year}-01-01T00:00:00+06:00`),
          $lt: new Date(`${year + 1}-01-01T00:00:00+06:00`),
        },
      },
    },
    {
      $group: {
        _id: { $month: { date: "$createdAt", timezone: "+06:00" } },
        total: { $sum: "$total" },
      },
    },
  ]);
  const byMonth = new Map(rows.map(({ _id, total }) => [_id, total]));

  return Array.from({ length: 12 }, (_, index) => roundMoney(byMonth.get(index + 1) ?? 0));
};

const getStatusCounts = async () => {
  const rows = await Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  const byStatus = new Map(rows.map(({ _id, count }) => [_id, count]));

  return ORDER_STATUSES.map((status) => ({ status, count: byStatus.get(status) ?? 0 }));
};

// In how many orders each category appears, most first
const getCategoryOrders = async () => {
  const rows = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    {
      $lookup: { from: "menus", localField: "items.menuItem", foreignField: "_id", as: "menu" },
    },
    { $group: { _id: { order: "$_id", category: { $first: "$menu.category" } } } },
    { $group: { _id: "$_id.category", orders: { $sum: 1 } } },
    { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
    { $sort: { orders: -1 } },
    { $limit: 6 },
  ]);

  return rows.map(({ category, orders }) => ({
    name: category[0]?.name ?? "Deleted items",
    orders,
  }));
};

const sumPaid = async (filter) => {
  const [row] = await Order.aggregate([
    { $match: { ...filter, paymentStatus: "paid" } },
    { $group: { _id: null, total: { $sum: "$total" } } },
  ]);
  return roundMoney(row?.total ?? 0);
};

// How many percent more or less than in the same days of last month
const getChanges = async () => {
  const { current, last } = monthSpans();
  const compare = async (count) =>
    growth(...(await Promise.all([count({ createdAt: last }), count({ createdAt: current })])));

  const [orders, revenue, customers, reservations] = await Promise.all([
    compare((filter) => Order.countDocuments(filter)),
    compare(sumPaid),
    compare((filter) => User.countDocuments({ ...filter, role: { $ne: "admin" } })),
    compare((filter) => Reservation.countDocuments(filter)),
  ]);

  return { orders, revenue, customers, reservations };
};

export const getStatsService = async () => {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const year = Number(localNow().slice(0, 4));

  const [
    menuItems,
    ordersToday,
    revenue,
    recentChanges,
    customers,
    reservations,
    monthlyRevenue,
    orderStatus,
    categoryOrders,
    changes,
  ] = await Promise.all([
    Menu.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: startOfToday() } }),
    sumPaid({}),
    AuditLog.countDocuments({ createdAt: { $gte: yesterday } }),
    User.countDocuments({ role: { $ne: "admin" } }),
    Reservation.countDocuments(),
    getMonthlyRevenue(year),
    getStatusCounts(),
    getCategoryOrders(),
    getChanges(),
  ]);

  return {
    menuItems,
    ordersToday,
    orders: orderStatus.reduce((sum, { count }) => sum + count, 0),
    revenue,
    recentChanges,
    customers,
    reservations,
    year,
    monthlyRevenue,
    orderStatus,
    categoryOrders,
    changes,
  };
};
