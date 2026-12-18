import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";

// The token only says who the user is. Their role is read from the database on
// every request, so taking away admin rights works at once.
export const createToken = (userId) =>
  jwt.sign({}, process.env.JWT_SECRET, { subject: String(userId), expiresIn: "7d" });

export const readToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });

// Logged out tokens are stored as a hash, never as the token itself.
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");
