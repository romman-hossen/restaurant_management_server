import mongoose from "mongoose";

// Made by Better Auth on the website: the password of each user. This server
// only writes here when an admin adds a customer or gives a new password.
const accountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountId: { type: String, required: true },
    providerId: { type: String, required: true },
    password: { type: String, select: false },
  },
  { collection: "account", timestamps: true, versionKey: false, autoIndex: false },
);

const Account = mongoose.model("Account", accountSchema);

export default Account;
