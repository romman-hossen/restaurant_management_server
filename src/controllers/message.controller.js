import { send } from "../common/send.js";
import {
  createMessageService,
  deleteMessageService,
  getMessagesService,
  updateMessageService,
} from "../services/index.js";

export const createMessage = async (req, res) => {
  await createMessageService(req.body);
  send(res, 201, "Message sent", null);
};

export const getMessages = async (req, res) => {
  send(res, 200, "Messages fetched", await getMessagesService());
};

export const updateMessage = async (req, res) => {
  send(res, 200, "Message updated", await updateMessageService(req.params.id, req.body));
};

export const deleteMessage = async (req, res) => {
  send(res, 200, "Message deleted", await deleteMessageService(req.params.id));
};
