import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

let pending;

// Connects once and reuses the connection. On Vercel every request calls this.
export const connectDatabase = async () => {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  pending ??= mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log("Mongodb connected successfully!!"))
    .catch((error) => {
      pending = undefined; // try again on the next call
      console.log("MongoDB connection failed !!", error.message);
      throw error;
    });

  await pending;
};
