import { z } from "zod";
import { emailField } from "./common.schema.js";

export const createMessageSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailField,
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(5).max(2000),
});

export const readMessageSchema = z.object({ isRead: z.boolean() });
