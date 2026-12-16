import { z } from "zod";

const passwordSchema = z.string().min(6).refine(
  (password) => Buffer.byteLength(password, "utf8") <= 72,
  { message: "Password must be at most 72 bytes" },
);

export const registerSchema = z.object({
  first_name: z.string().trim().min(3).max(50),
  last_name: z.string().trim().min(3).max(50),
  email: z.email().trim().toLowerCase(),
  phone_number: z.coerce.string().trim().regex(/^\+?[0-9]{7,15}$/),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: passwordSchema,
});

