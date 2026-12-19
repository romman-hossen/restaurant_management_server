import { send } from "../common/send.js";
import { toPublicUser, updateProfileService } from "../services/index.js";

export const getProfile = async (req, res) => {
  send(res, 200, "Profile fetched", toPublicUser(req.user));
};

export const updateProfile = async (req, res) => {
  send(res, 200, "Profile updated", await updateProfileService(req.user, req.body));
};
