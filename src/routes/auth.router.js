import express from "express";
import { loginSchema, registerSchema } from "../validationSchema/auth.schema.js";
import { validate } from "../middlewares/index.js";
import { login, register } from "../controllers/index.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

export default router;
