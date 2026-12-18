import { sendMail } from "../common/mailer.js";
import { getSettingsService } from "./settings.service.js";

// Emails the restaurant when "field" (notifyOrders, ...) and email are both on.
// A problem with the email never breaks the order or booking itself.
export const emailRestaurant = async (field, subject, lines) => {
  try {
    const settings = await getSettingsService();
    if (!settings.notifyEmail || !settings[field] || !settings.email) return;

    await sendMail({ to: settings.email, subject, text: lines.join("\n") });
  } catch (error) {
    console.error("The email was not sent:", error.message);
  }
};
