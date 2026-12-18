// The entry point on Vercel. Locally the app still starts from src/server.js.
import app from "../src/app.js";
import { connectDatabase } from "../src/config/database.js";
import { missingEnv } from "../src/config/env.js";

const unavailable = (res, message) => {
  res.statusCode = 503;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify({ success: false, message }));
};

export default async function handler(req, res) {
  // Browsers ask for permission first. That question needs no database.
  if (req.method !== "OPTIONS") {
    const missing = missingEnv();
    if (missing.length > 0) {
      return unavailable(res, `Not set on the server: ${missing.join(", ")}`);
    }

    try {
      await connectDatabase();
    } catch {
      return unavailable(res, "Database is not reachable");
    }
  }

  return app(req, res);
}
