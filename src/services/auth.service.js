import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import Account from "../models/account-model.js";
import Session from "../models/session-model.js";
import User from "../models/user-model.js";

// Login, sign up and logout happen on the website with Better Auth. This file
// is for the parts of an account that the restaurant server changes.
const CREDENTIAL = "credential"; // Better Auth's name for "email and password"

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

const toEmailError = (error) =>
  error?.code === 11000
    ? new AppError("An account with this email already exists", 409)
    : error;

const hashPassword = (password) => bcrypt.hash(password, 12);

// Closes the login on every device
export const endSessions = (userId, session) => Session.deleteMany({ userId }, { session });

// The user and the password are saved together, or not at all
export const createUser = async ({ password, ...data }) => {
  const hash = await hashPassword(password);

  try {
    return await mongoose.connection.transaction(async (session) => {
      const [user] = await User.create([data], { session });
      const account = {
        userId: user._id,
        accountId: user._id.toString(),
        providerId: CREDENTIAL,
        password: hash,
      };
      await Account.create([account], { session });
      return user;
    });
  } catch (error) {
    throw toEmailError(error);
  }
};

export const setPassword = async (userId, password) => {
  const hash = await hashPassword(password);

  await mongoose.connection.transaction(async (session) => {
    await Account.updateOne(
      { userId, providerId: CREDENTIAL },
      { password: hash, $setOnInsert: { accountId: String(userId) } },
      { upsert: true, session },
    );
    await endSessions(userId, session);
  });
};

// Deletes the password and the logins too
export const deleteUser = (filter) =>
  mongoose.connection.transaction(async (session) => {
    const user = await User.findOneAndDelete(filter, { session });
    if (!user) return null;
    await Account.deleteMany({ userId: user._id }, { session });
    await endSessions(user._id, session);
    return user;
  });

export const updateProfileService = async (user, data) => {
  try {
    user.set(data);
    return toPublicUser(await user.save());
  } catch (error) {
    throw toEmailError(error);
  }
};
