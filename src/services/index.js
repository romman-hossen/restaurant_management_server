import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { AppError } from "../common/index.js";
import { users } from "../models/index.js";

const toPublicUser = ({ passwordHash, ...user }) => user;

export const registerService = async (data) => {
  if (users.some((user) => user.email === data.email)) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = {
    id: randomUUID(),
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    phone_number: data.phone_number,
    passwordHash: await bcrypt.hash(data.password, 12),
  };

  if (users.some((existingUser) => existingUser.email === user.email)) {
    throw new AppError("An account with this email already exists", 409);
  }

  users.push(user);
  return toPublicUser(user);
};

export const loginService = async (data) => {
  const user = users.find((candidate) => candidate.email === data.email);
  const passwordMatches =
    user && (await bcrypt.compare(data.password, user.passwordHash));

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return toPublicUser(user);
};
