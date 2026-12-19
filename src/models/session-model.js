import mongoose from "mongoose";

// Made by Better Auth on the website: one for every device that is logged in.
// Deleting it logs that device out.
const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  { collection: "session", versionKey: false, autoIndex: false },
);

const Session = mongoose.model("Session", sessionSchema);

export default Session;
