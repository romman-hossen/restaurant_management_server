import Message from "../models/message-model.js";
import Order from "../models/order-model.js";
import Reservation from "../models/reservation-model.js";
import Settings, { SETTINGS_ID } from "../models/settings-model.js";
import { findChanges, recordChange } from "./audit.service.js";

const FIELDS = [
  "name",
  "email",
  "phone",
  "address",
  "openingTime",
  "closingTime",
  "facebook",
  "instagram",
  "x",
  "yearsExperience",
  "happyCustomers",
  "notifyOrders",
  "notifyReservations",
  "notifyMessages",
  "notifyEmail",
  "language",
  "theme",
];

const toSettings = (settings) =>
  Object.fromEntries(FIELDS.map((field) => [field, settings[field]]));

// Until an admin saves something, the defaults of the model are used.
const findSettings = async () =>
  (await Settings.findById(SETTINGS_ID)) ?? new Settings({ _id: SETTINGS_ID });

export const getSettingsService = async () => toSettings(await findSettings());

export const updateSettingsService = async (data, user) => {
  const before = await getSettingsService();
  const saved = await Settings.findByIdAndUpdate(SETTINGS_ID, data, {
    upsert: true,
    setDefaultsOnInsert: true,
    returnDocument: "after",
  });
  const after = toSettings(saved);

  const changes = findChanges(before, after, FIELDS);
  if (changes.length > 0) {
    await recordChange(user, {
      action: "UPDATE",
      entity: "Settings",
      entityId: SETTINGS_ID,
      entityName: after.name,
      changes,
    });
  }

  return after;
};

// What is waiting for an admin. A counter that is switched off stays 0.
export const getAlertsService = async () => {
  const settings = await getSettingsService();
  const count = (on, model, filter) => (on ? model.countDocuments(filter) : 0);

  const [orders, reservations, messages] = await Promise.all([
    count(settings.notifyOrders, Order, { status: "pending" }),
    count(settings.notifyReservations, Reservation, { status: "pending" }),
    count(settings.notifyMessages, Message, { isRead: false }),
  ]);

  return { orders, reservations, messages };
};
