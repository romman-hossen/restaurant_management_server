import mongoose from "mongoose";

export const RESERVATION_STATUSES = ["pending", "confirmed", "cancelled"];

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    // Plain text in Bangladesh time, so no time zone can move a booking
    date: { type: String, required: true }, // "2026-12-31"
    time: { type: String, required: true }, // "19:30"
    guests: { type: Number, required: true, min: 1, max: 20 },
    note: { type: String, trim: true, maxlength: 300, default: "" },
    status: { type: String, enum: RESERVATION_STATUSES, default: "pending" },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

reservationSchema.index({ date: -1, time: -1 });

const Reservation = mongoose.model("Reservation", reservationSchema);

export default Reservation;
