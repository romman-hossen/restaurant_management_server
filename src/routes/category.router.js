import express from "express";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "../controllers/category.controller.js";
import { validate } from "../middlewares/index.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validationSchema/categoryValidation.schema.js";

const router = express.Router();

router.post("/", validate(createCategorySchema), createCategory);
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.patch("/:id", validate(updateCategorySchema), updateCategory);
router.delete("/:id", deleteCategory);

export default router;
