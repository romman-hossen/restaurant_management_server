import { z } from "zod";
import { LANGUAGES, THEMES } from "../models/settings-model.js";
import { atLeastOne, emailField, phoneField, timeField } from "./common.schema.js";

const empty = z.literal("");
const aboutNumber = z
  .string()
  .trim()
  .regex(/^([0-9]{1,6}\+?)?$/, "Use a number like 10 or 10+");
const link = z.union([
  empty,
  z.url({ protocol: /^https?$/, error: "Use a link that starts with http" }).max(300),
]);

export const updateSettingsSchema = atLeastOne(
  z
    .object({
      name: z.string().trim().min(2).max(60),
      email: z.union([empty, emailField]),
      phone: z.union([empty, phoneField]),
      address: z.string().trim().max(200),
      openingTime: timeField,
      closingTime: timeField,
      facebook: link,
      instagram: link,
      x: link,
      yearsExperience: aboutNumber,
      happyCustomers: aboutNumber,
      notifyOrders: z.boolean(),
      notifyReservations: z.boolean(),
      notifyMessages: z.boolean(),
      notifyEmail: z.boolean(),
      language: z.enum(LANGUAGES),
      theme: z.enum(THEMES),
    })
    .partial(),
);
