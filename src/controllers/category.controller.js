import { send } from "../common/send.js";
import { parseQuery } from "../middlewares/index.js";
import {
  createCategoryService,
  deleteCategoryService,
  getAllCategoriesService,
  getCategoryByIdService,
  updateCategoryService,
} from "../services/index.js";
import { listCategorySchema } from "../validationSchema/categoryValidation.schema.js";

// Express 5 sends errors from async functions to the error handler by itself.
export const createCategory = async (req, res) => {
  send(res, 201, "Category created", await createCategoryService(req.body, req.user));
};

export const getAllCategories = async (req, res) => {
  const query = parseQuery(listCategorySchema, req.query);
  send(res, 200, "Categories fetched", await getAllCategoriesService(query));
};

export const getCategoryById = async (req, res) => {
  send(res, 200, "Category fetched", await getCategoryByIdService(req.params.id));
};

export const updateCategory = async (req, res) => {
  const category = await updateCategoryService(req.params.id, req.body, req.user);
  send(res, 200, "Category updated", category);
};

export const deleteCategory = async (req, res) => {
  send(res, 200, "Category deleted", await deleteCategoryService(req.params.id, req.user));
};
