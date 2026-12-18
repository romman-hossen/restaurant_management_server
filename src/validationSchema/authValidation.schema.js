import { z } from "zod";
import { atLeastOne, emailField as email, phoneField } from "./common.schema.js";

const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be at most 72 bytes",
  });

// Leaving the phone number empty is fine
const phone = z.union([z.literal(""), phoneField]);

const name = z.string().trim().min(1, "This field is required").max(50);

export const registerSchema = z.object({
  first_name: name,
  last_name: name,
  email,
  phone_number: phone.optional(),
  password: newPassword,
});

// Older accounts may have a shorter password, so login does not check its length
export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});

export const updateProfileSchema = atLeastOne(
  z
    .object({
      first_name: name,
      last_name: name,
      email,
      phone_number: phone,
      address: z.string().trim().max(200),
      date_of_birth: z.union([z.literal(""), z.iso.date("Enter a valid date")]),
    })
    .partial(),
);

// An admin may switch an account on or off
export const updateCustomerSchema = z.object({ is_active: z.boolean() });

// An admin sets a new password for a customer who forgot theirs
export const resetPasswordSchema = z.object({ new_password: newPassword });

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(200),
  new_password: newPassword,
});
