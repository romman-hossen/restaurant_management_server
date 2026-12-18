import mongoose from "mongoose";

export const USER_ROLES = ["user", "moderator", "admin"];

const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true, maxlength: 50 },
    last_name: { type: String, required: true, trim: true, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone_number: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, maxlength: 200, default: "" },
    date_of_birth: { type: String, default: "" }, // "1998-03-15"
    role: { type: String, enum: USER_ROLES, default: "user" },
    is_active: { type: Boolean, default: true },
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
