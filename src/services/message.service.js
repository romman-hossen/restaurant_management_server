import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import Message from "../models/message-model.js";
import { emailRestaurant } from "./notification.service.js";

const toMessage = ({ _id, name, email, subject, message, isRead, createdAt }) => ({
  id: _id.toString(),
  name,
  email,
  subject,
  message,
  isRead,
  createdAt,
});

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Invalid message id", 400);
};

const assertFound = (message) => {
  if (!message) throw new AppError("Message not found", 404);
};

export const createMessageService = async (data) => {
  await Message.create(data);
  await emailRestaurant("notifyMessages", `New message: ${data.subject}`, [
    `${data.name}, ${data.email}`,
    "",
    data.message,
  ]);
};

export const getMessagesService = async () => {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200);
  return messages.map(toMessage);
};

export const updateMessageService = async (id, { isRead }) => {
  assertValidId(id);
  const message = await Message.findByIdAndUpdate(
    id,
    { isRead },
    { returnDocument: "after" },
  );
  assertFound(message);
  return toMessage(message);
};

export const deleteMessageService = async (id) => {
  assertValidId(id);
  const message = await Message.findByIdAndDelete(id);
  assertFound(message);
  return toMessage(message);
};
