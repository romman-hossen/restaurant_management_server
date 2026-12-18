import { z } from "zod";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../common/order-rules.js";
import { phoneField } from "./common.schema.js";

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: phoneField,
  paymentMethod: z.enum(PAYMENT_METHODS).default("cash"),
  items: z
    .array(
      z.object({
        itemId: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid item id"),
        variant: z.string().trim().max(40).optional(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, "Your cart is empty")
    .max(30),
});

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });
export const paymentStatusSchema = z.object({ paymentStatus: z.enum(PAYMENT_STATUSES) });
