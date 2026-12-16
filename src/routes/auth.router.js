import express from "express";
import { loginSchema, registerSchema } from "../validationSchema/authValidation.schema.js";
import { validate } from "../middlewares/index.js";
import { login, register } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

export default router;
