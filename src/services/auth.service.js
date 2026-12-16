import bcrypt from "bcrypt";
import { AppError } from "../common/index.js";
import User from "../models/user-model.js";

const toPublicUser = (user) => ({
  id: user._id.toString(),
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  phone_number: user.phone_number,
});

export const registerService = async (data) => {
  const passwordHash = await bcrypt.hash(data.password, 12);

  try {
    const user = await User.create({
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone_number: data.phone_number,
      passwordHash,
    });

    return toPublicUser(user);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError("An account with this email already exists", 409);
    }

    throw error;
  }
};

export const loginService = async (data) => {
  const user = await User.findOne({ email: data.email }).select("+passwordHash");
  const passwordMatches = user
    ? await bcrypt.compare(data.password, user.passwordHash)
    : false;

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return toPublicUser(user);
};
