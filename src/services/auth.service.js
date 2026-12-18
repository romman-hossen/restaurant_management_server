import bcrypt from "bcrypt";
import { AppError } from "../common/index.js";
import { createToken, hashToken } from "../common/token.js";
import RevokedToken from "../models/revoked-token-model.js";
import User from "../models/user-model.js";

export const toPublicUser = (user) => ({
  id: user._id.toString(),
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  phone_number: user.phone_number,
  address: user.address,
  date_of_birth: user.date_of_birth,
  role: user.role,
  is_active: user.is_active,
  createdAt: user.createdAt,
});

const withToken = (user) => ({ user: toPublicUser(user), token: createToken(user._id) });

const toEmailError = (error) =>
  error?.code === 11000
    ? new AppError("An account with this email already exists", 409)
    : error;

export const createUser = async ({ password, ...data }) => {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await User.create({ ...data, passwordHash });
  } catch (error) {
    throw toEmailError(error);
  }
};

export const registerService = async (data) => withToken(await createUser(data));

export const loginService = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError("Invalid email or password", 401);
  }
  if (!user.is_active) {
    throw new AppError("This account is turned off. Please contact the restaurant.", 403);
  }

  return withToken(user);
};

export const logoutService = async ({ value, expiresAt }) => {
  const tokenHash = hashToken(value);
  await RevokedToken.updateOne({ tokenHash }, { tokenHash, expiresAt }, { upsert: true });
};

export const updateProfileService = async (user, data) => {
  try {
    user.set(data);
    return toPublicUser(await user.save());
  } catch (error) {
    throw toEmailError(error);
  }
};

export const setPassword = async (user, password) => {
  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordChangedAt = new Date(); // ends every older login
  await user.save();
};

export const changePasswordService = async (userId, { current_password, new_password }) => {
  const user = await User.findById(userId).select("+passwordHash");

  // 400, not 401: the login itself is fine
  if (!(await bcrypt.compare(current_password, user.passwordHash))) {
    throw new AppError("The current password is wrong", 400);
  }

  await setPassword(user, new_password);

  return withToken(user);
};
