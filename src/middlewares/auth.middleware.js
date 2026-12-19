import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import { readToken } from "../common/token.js";
import Session from "../models/session-model.js";
import User from "../models/user-model.js";

const expired = () => new AppError("Please log in again", 401);

// Finds out who is calling and puts them on req.user. The role comes from the
// database every time, so taking away admin rights works at once.
export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError("Please log in first", 401);

  const { sub, sid } = await readToken(token);
  if (!mongoose.isValidObjectId(sub) || !mongoose.isValidObjectId(sid)) throw expired();

  const [user, session] = await Promise.all([
    User.findById(sub),
    // Gone after a logout or a new password
    Session.exists({ _id: sid, userId: sub, expiresAt: { $gt: new Date() } }),
  ]);
  if (!user || !user.is_active || !session) throw expired();

  req.user = user;
  next();
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") throw new AppError("Only an admin can do this", 403);
  next();
};

export const requireAdmin = [requireAuth, adminOnly];
