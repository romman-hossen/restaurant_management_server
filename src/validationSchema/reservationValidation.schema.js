import { z } from "zod";
import { RESERVATION_STATUSES } from "../models/reservation-model.js";
import { atLeastOne, emailField, phoneField, timeField } from "./common.schema.js";

const details = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailField,
  phone: phoneField,
  date: z.iso.date("Enter a valid date"),
  time: timeField,
  guests: z.number().int().min(1).max(20),
});
const note = z.string().trim().max(300);

export const createReservationSchema = details.extend({ note: note.optional() });

export const updateReservationSchema = atLeastOne(
  details.extend({ note, status: z.enum(RESERVATION_STATUSES) }).partial(),
);
