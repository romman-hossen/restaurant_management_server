import express from "express";
import {
  createMessage,
  deleteMessage,
  getMessages,
  updateMessage,
} from "../controllers/message.controller.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  createMessageSchema,
  readMessageSchema,
} from "../validationSchema/messageValidation.schema.js";

const router = express.Router();

// The contact form is open to everyone, also without an account
router.post("/", validate(createMessageSchema), createMessage);

router.use(requireAdmin);
router.get("/", getMessages);
router.patch("/:id", validate(readMessageSchema), updateMessage);
router.delete("/:id", deleteMessage);

export default router;
