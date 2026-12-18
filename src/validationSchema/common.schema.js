import { z } from "zod";

// Field rules that several forms share
export const emailField = z.email("Enter a valid email").trim().toLowerCase();

export const phoneField = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{7,15}$/, "Enter a valid phone number");

export const timeField = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time");

export const atLeastOne = (schema) =>
  schema.refine((data) => Object.keys(data).length > 0, {
    message: "Send something to update",
  });
