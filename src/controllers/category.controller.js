import {
  createCategoryService,
  deleteCategoryService,
  getAllCategoriesService,
  getCategoryByIdService,
  updateCategoryService,
} from "../services/index.js";

// Express 5 sends errors from async functions to the error handler by itself.
const send = (res, statusCode, message, data) =>
  res.status(statusCode).json({ success: true, message, data });

export const createCategory = async (req, res) => {
  const category = await createCategoryService(req.body);
  send(res, 201, "Category created", category);
};

export const getAllCategories = async (req, res) => {
  const categories = await getAllCategoriesService();
  send(res, 200, "Categories fetched", categories);
};

export const getCategoryById = async (req, res) => {
  const category = await getCategoryByIdService(req.params.id);
  send(res, 200, "Category fetched", category);
};

export const updateCategory = async (req, res) => {
  const category = await updateCategoryService(req.params.id, req.body);
  send(res, 200, "Category updated", category);
};

export const deleteCategory = async (req, res) => {
  const category = await deleteCategoryService(req.params.id);
  send(res, 200, "Category deleted", category);
};
