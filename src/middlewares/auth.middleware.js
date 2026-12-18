import { AppError } from "../common/index.js";
import { hashToken, readToken } from "../common/token.js";
import RevokedToken from "../models/revoked-token-model.js";
import User from "../models/user-model.js";

const expired = () => new AppError("Please log in again", 401);

// Finds out who is calling and puts them on req.user.
export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError("Please log in first", 401);

  let payload;
  try {
    payload = readToken(token);
  } catch {
    throw expired();
  }

  const [user, revoked] = await Promise.all([
    User.findById(payload.sub),
    RevokedToken.exists({ tokenHash: hashToken(token) }),
  ]);
  if (!user || !user.is_active || revoked) throw expired();

  // A new password ends every older login
  const changedAt = Math.floor((user.passwordChangedAt?.getTime() ?? 0) / 1000);
  if (payload.iat < changedAt) throw expired();

  req.user = user;
  req.token = { value: token, expiresAt: new Date(payload.exp * 1000) };
  next();
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") throw new AppError("Only an admin can do this", 403);
  next();
};

export const requireAdmin = [requireAuth, adminOnly];
