import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import Category from "../models/category-model.js";

const toCategory = (category) => ({
  id: category._id.toString(),
  name: category.name,
  description: category.description,
});

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category id", 400);
  }
};

const assertFound = (category) => {
  if (!category) {
    throw new AppError("Category not found", 404);
  }
};

// MongoDB error 11000 means the unique name index was broken
const toDuplicateError = (error) =>
  error?.code === 11000
    ? new AppError("A category with this name already exists", 409)
    : error;

export const createCategoryService = async (data) => {
  try {
    return toCategory(await Category.create(data));
  } catch (error) {
    throw toDuplicateError(error);
  }
};

export const getAllCategoriesService = async () => {
  const categories = await Category.find()
    .collation({ locale: "en", strength: 2 })
    .sort({ name: 1 });

  return categories.map(toCategory);
};

export const getCategoryByIdService = async (id) => {
  assertValidId(id);

  const category = await Category.findById(id);
  assertFound(category);

  return toCategory(category);
};

export const updateCategoryService = async (id, data) => {
  assertValidId(id);

  try {
    const category = await Category.findByIdAndUpdate(id, data, {
      returnDocument: "after",
      runValidators: true,
    });
    assertFound(category);

    return toCategory(category);
  } catch (error) {
    throw toDuplicateError(error);
  }
};

export const deleteCategoryService = async (id) => {
  assertValidId(id);

  const category = await Category.findByIdAndDelete(id);
  assertFound(category);

  return toCategory(category);
};
