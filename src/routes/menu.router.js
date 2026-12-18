import express from "express";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuImage,
  getMenuItem,
  getMenuItems,
  rateMenuItem,
  updateMenuItem,
} from "../controllers/menu.controller.js";
import { requireAdmin, requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  createMenuSchema,
  rateMenuSchema,
  updateMenuSchema,
} from "../validationSchema/menuValidation.schema.js";

const router = express.Router();

// Everyone can read
router.get("/", getMenuItems);
router.get("/:id", getMenuItem);
router.get("/:id/image", getMenuImage);

// A customer rates food they ordered
router.put("/:id/rating", requireAuth, express.json(), validate(rateMenuSchema), rateMenuItem);

// Only an admin can change. The login is checked before the bigger body is read.
router.use(requireAdmin, express.json({ limit: "1mb" }));
router.post("/", validate(createMenuSchema), createMenuItem);
router.patch("/:id", validate(updateMenuSchema), updateMenuItem);
router.delete("/:id", deleteMenuItem);

export default router;
