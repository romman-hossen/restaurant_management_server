import express from "express";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "../controllers/category.controller.js";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/index.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validationSchema/categoryValidation.schema.js";

const router = express.Router();

// Everyone can read
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// Only an admin can change
router.post("/", requireAdmin, validate(createCategorySchema), createCategory);
router.patch("/:id", requireAdmin, validate(updateCategorySchema), updateCategory);
router.delete("/:id", requireAdmin, deleteCategory);

export default router;
