import { send } from "../common/send.js";
import {
  changePasswordService,
  loginService,
  logoutService,
  registerService,
  toPublicUser,
  updateProfileService,
} from "../services/index.js";

export const register = async (req, res) => {
  send(res, 201, "Registration successful", await registerService(req.body));
};

export const login = async (req, res) => {
  send(res, 200, "Login successful", await loginService(req.body));
};

export const logout = async (req, res) => {
  await logoutService(req.token);
  send(res, 200, "Logged out", null);
};

export const getProfile = async (req, res) => {
  send(res, 200, "Profile fetched", toPublicUser(req.user));
};

export const updateProfile = async (req, res) => {
  send(res, 200, "Profile updated", await updateProfileService(req.user, req.body));
};

export const changePassword = async (req, res) => {
  send(res, 200, "Password changed", await changePasswordService(req.user._id, req.body));
};
