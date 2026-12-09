import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export const connectDatabase = async () => {
  const MONGODB_URI= process.env.MONGO_URI;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is required");
  }
  try{
    await mongoose.connect(MONGODB_URI);
    console.log("Mongodb connected successfully!!")
  }
  catch(error){
    console.log("MongoDB connection failed !!",error.message)
    process.exit(1);
  }
};
