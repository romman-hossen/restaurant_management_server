import express from "express";
import { getProfile, updateProfile } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import { updateProfileSchema } from "../validationSchema/authValidation.schema.js";

const router = express.Router();

// Login, sign up, logout and passwords are on the website (Better Auth)
router.get("/me", requireAuth, getProfile);
router.patch("/me", requireAuth, validate(updateProfileSchema), updateProfile);

export default router;
