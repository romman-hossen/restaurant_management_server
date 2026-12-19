// Run once after switching to Better Auth:  npm run move-logins
// Older accounts keep their password in the users collection. Better Auth looks
// for it in the account collection, so this moves it there. Nobody needs a new
// password. Running it again does no harm.
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";

await connectDatabase();
const { db } = mongoose.connection;
const users = db.collection("users");
const old = await users.find({ passwordHash: { $exists: true } }).toArray();

for (const user of old) {
  const now = new Date();
  // Copy first, then remove, so a stop in between loses nothing
  await db.collection("account").updateOne(
    { userId: user._id, providerId: "credential" },
    {
      $setOnInsert: {
        accountId: user._id.toString(),
        password: user.passwordHash,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true },
  );
  await users.updateOne(
    { _id: user._id },
    {
      $set: { name: `${user.first_name} ${user.last_name}`, emailVerified: false },
      $unset: { passwordHash: "", passwordChangedAt: "" },
    },
  );
}

console.log(`${old.length} account(s) moved to Better Auth.`);
await mongoose.disconnect();
