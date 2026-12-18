import mongoose from "mongoose";

export const THEMES = ["default", "light"];
export const LANGUAGES = ["en", "bn"];

// There is only one settings record, so it has a fixed id.
export const SETTINGS_ID = "restaurant";

const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: SETTINGS_ID },
    name: { type: String, default: "HungryMania" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "Dhaka, Bangladesh" },
    openingTime: { type: String, default: "10:00" },
    closingTime: { type: String, default: "23:00" },
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    x: { type: String, default: "" },
    // Shown on the About page, like "10+"
    yearsExperience: { type: String, default: "" },
    happyCustomers: { type: String, default: "" },
    // Which counters show up in the dashboard menu
    notifyOrders: { type: Boolean, default: true },
    notifyReservations: { type: Boolean, default: true },
    notifyMessages: { type: Boolean, default: true },
    // Also send those to the restaurant email
    notifyEmail: { type: Boolean, default: false },
    language: { type: String, enum: LANGUAGES, default: "en" },
    theme: { type: String, enum: THEMES, default: "default" },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
