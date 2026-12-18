// Gives an existing account admin rights:  npm run make-admin -- someone@example.com
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";
import User from "../src/models/user-model.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.log("Write the email too:  npm run make-admin -- someone@example.com");
} else {
  await connectDatabase();
  const user = await User.findOneAndUpdate({ email }, { role: "admin", is_active: true });
  console.log(user ? `${email} is now an admin.` : `No account uses ${email}. Register first.`);
  await mongoose.disconnect();
}
