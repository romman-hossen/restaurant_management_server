import { send } from "../common/send.js";
import {
  createOrderService,
  deleteOrderService,
  getMyOrdersService,
  getOrdersService,
  updateOrderStatusService,
  updatePaymentStatusService,
} from "../services/index.js";

export const createOrder = async (req, res) => {
  send(res, 201, "Order placed", await createOrderService(req.body, req.user));
};

export const getOrders = async (req, res) => {
  send(res, 200, "Orders fetched", await getOrdersService());
};

export const getMyOrders = async (req, res) => {
  send(res, 200, "Orders fetched", await getMyOrdersService(req.user._id));
};

export const updateOrderStatus = async (req, res) => {
  const order = await updateOrderStatusService(req.params.id, req.body.status, req.user);
  send(res, 200, "Order updated", order);
};

export const updatePaymentStatus = async (req, res) => {
  const { paymentStatus } = req.body;
  const order = await updatePaymentStatusService(req.params.id, paymentStatus, req.user);
  send(res, 200, "Payment updated", order);
};

export const deleteOrder = async (req, res) => {
  send(res, 200, "Order deleted", await deleteOrderService(req.params.id, req.user));
};
