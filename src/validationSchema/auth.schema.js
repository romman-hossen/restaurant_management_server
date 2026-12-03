import { z } from "zod";


export const registerSchema = z.object({
  first_name: z.string().min(3),
  last_name: z.string().min(3),
  email: z.email(),
  phone_number: z.coerce.number(),
  password: z.string().min(6),
});


export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
