import dotenv from "dotenv";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { missingEnv } from "./config/env.js";

dotenv.config();

const startServer = async () => {
  try {
    const missing = missingEnv();
    if (missing.length > 0) {
      throw new Error(`Add ${missing.join(" and ")} to the .env file`);
    }

    await connectDatabase();

    const port = process.env.PORT || 5000;
    app.listen(port, (error) => {
      if (error) throw error; // for example: the port is already used
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exitCode = 1;
  }
};

startServer();
