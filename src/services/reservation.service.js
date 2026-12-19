import mongoose from "mongoose";
import { localNow } from "../common/dates.js";
import { AppError } from "../common/index.js";
import Reservation from "../models/reservation-model.js";
import { findChanges, recordChange } from "./audit.service.js";
import { emailRestaurant } from "./notification.service.js";

const FIELDS = ["name", "email", "phone", "date", "time", "guests", "note", "status"];

const toReservation = (reservation) => ({
  id: reservation._id.toString(),
  ...Object.fromEntries(FIELDS.map((field) => [field, reservation[field]])),
  createdAt: reservation.createdAt,
});

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Invalid reservation id", 400);
};

const assertFound = (reservation) => {
  if (!reservation) throw new AppError("Reservation not found", 404);
};

const YEAR = 365 * 24 * 60 * 60 * 1000;

const assertGoodTime = ({ date, time }) => {
  const wanted = `${date}T${time}`;
  if (wanted <= localNow()) {
    throw new AppError("Please pick a time in the future", 400);
  }
  // Mostly a typing mistake in the year
  if (wanted > localNow(Date.now() + YEAR)) {
    throw new AppError("Please pick a date within one year", 400);
  }
};

const logReservation = (user, action, reservation, changes) =>
  recordChange(user, {
    action,
    entity: "Reservation",
    entityId: reservation.id,
    entityName: `${reservation.name}, ${reservation.date} ${reservation.time}`,
    changes,
  });

export const createReservationService = async (data, user) => {
  assertGoodTime(data);
  const result = toReservation(await Reservation.create({ ...data, user: user._id }));

  await emailRestaurant("notifyReservations", `New reservation, ${result.date} ${result.time}`, [
    `${result.name}, ${result.phone}`,
    `Guests: ${result.guests}`,
    ...(result.note ? [`Note: ${result.note}`] : []),
  ]);

  return result;
};

// Latest date first, of everyone or of one user
export const getReservationsService = async (userId) => {
  const reservations = await Reservation.find(userId ? { user: userId } : {})
    .sort({ date: -1, time: -1 })
    .limit(500);
  return reservations.map(toReservation);
};

export const updateReservationService = async (id, data, user) => {
  assertValidId(id);

  const reservation = await Reservation.findById(id);
  assertFound(reservation);
  // The customer may have cancelled while an admin had an older list open
  if (reservation.status === "cancelled" && data.status && data.status !== "cancelled") {
    throw new AppError("This reservation was cancelled. Please make a new one.", 409);
  }
  const before = toReservation(reservation);

  reservation.set(data);
  // An old booking may still be cancelled, but not moved into the past
  if (reservation.isModified("date") || reservation.isModified("time")) {
    assertGoodTime(reservation);
  }
  const after = toReservation(await reservation.save());

  const changes = findChanges(before, after, FIELDS);
  if (changes.length > 0) await logReservation(user, "UPDATE", after, changes);

  return after;
};

// A customer can only cancel their own booking
export const cancelReservationService = async (id, user) => {
  assertValidId(id);

  const reservation = await Reservation.findOneAndUpdate(
    { _id: id, user: user._id },
    { status: "cancelled" },
    { returnDocument: "after" },
  );
  assertFound(reservation);

  return toReservation(reservation);
};

export const deleteReservationService = async (id, user) => {
  assertValidId(id);

  const reservation = await Reservation.findByIdAndDelete(id);
  assertFound(reservation);

  const deleted = toReservation(reservation);
  await logReservation(user, "DELETE", deleted);

  return deleted;
};
