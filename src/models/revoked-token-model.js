import mongoose from "mongoose";

// Tokens of users who logged out. MongoDB removes each one when it expires.
const revokedTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false },
);

const RevokedToken = mongoose.model("RevokedToken", revokedTokenSchema);

export default RevokedToken;
