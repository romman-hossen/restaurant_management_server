import express from "express";
import {
  createOrder,
  deleteOrder,
  getMyOrders,
  getOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "../controllers/order.controller.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  createOrderSchema,
  orderStatusSchema,
  paymentStatusSchema,
} from "../validationSchema/orderValidation.schema.js";

const router = express.Router();

// Customers
router.post("/", requireAuth, validate(createOrderSchema), createOrder);
router.get("/mine", requireAuth, getMyOrders);

// Admin
router.get("/", requireAdmin, getOrders);
router.patch("/:id/status", requireAdmin, validate(orderStatusSchema), updateOrderStatus);
router.patch("/:id/payment", requireAdmin, validate(paymentStatusSchema), updatePaymentStatus);
router.delete("/:id", requireAdmin, deleteOrder);

export default router;
