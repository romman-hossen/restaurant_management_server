import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import { searchFilter, slugify } from "../common/text.js";
import Category from "../models/category-model.js";
import Menu from "../models/menu-model.js";
import { findChanges, recordChange } from "./audit.service.js";

const TRACKED = ["name", "slug", "description", "imageUrl", "isActive"];

const toCategory = (category, itemCount) => ({
  id: category._id.toString(),
  name: category.name,
  slug: category.slug || slugify(category.name),
  description: category.description,
  imageUrl: category.imageUrl,
  isActive: category.isActive,
  createdAt: category.createdAt,
  ...(itemCount !== undefined && { itemCount }),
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

// MongoDB error 11000 means a unique index was broken
const toDuplicateError = (error) => {
  if (error?.code !== 11000) return error;
  const field = error.keyPattern?.slug ? "slug" : "name";
  return new AppError(`A category with this ${field} already exists`, 409);
};

const toSlug = (data) => {
  const slug = slugify(data.slug || data.name);
  if (!slug) throw new AppError("The name needs at least one letter or number", 400);
  return slug;
};

const logCategory = (user, action, category, changes) =>
  recordChange(user, {
    action,
    entity: "Category",
    entityId: category.id,
    entityName: category.name,
    changes,
  });

export const createCategoryService = async (data, user) => {
  try {
    const category = toCategory(await Category.create({ ...data, slug: toSlug(data) }));
    await logCategory(user, "CREATE", category);
    return category;
  } catch (error) {
    throw toDuplicateError(error);
  }
};

// Used when a food card names its category: reuse it, or add it if it is new.
export const findOrCreateCategory = async (name, user) => {
  const find = () =>
    Category.findOne({ name }).collation({ locale: "en", strength: 2 });

  const existing = await find();
  if (existing) return existing;

  try {
    await createCategoryService({ name }, user);
  } catch (error) {
    // Someone else may have added the same name a moment ago
    if (error.statusCode !== 409 || !(await find())) throw error;
  }
  return find();
};

export const getAllCategoriesService = async ({ search, status } = {}) => {
  const filter = search ? searchFilter(search) : {};
  if (status) filter.isActive = status === "active" ? { $ne: false } : false;

  const [categories, counts] = await Promise.all([
    Category.find(filter).collation({ locale: "en", strength: 2 }).sort({ name: 1 }),
    Menu.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const itemCount = new Map(counts.map(({ _id, count }) => [String(_id), count]));

  return categories.map((c) => toCategory(c, itemCount.get(c._id.toString()) ?? 0));
};

export const getCategoryByIdService = async (id) => {
  assertValidId(id);

  const category = await Category.findById(id);
  assertFound(category);

  return toCategory(category);
};

export const updateCategoryService = async (id, data, user) => {
  assertValidId(id);

  const category = await Category.findById(id);
  assertFound(category);
  const before = toCategory(category);

  category.set(data);
  // An emptied slug is made from the name again
  if (data.slug !== undefined || !category.slug) {
    category.slug = toSlug({ slug: data.slug, name: category.name });
  }

  try {
    await category.save();
  } catch (error) {
    throw toDuplicateError(error);
  }

  const after = toCategory(category);
  const changes = findChanges(before, after, TRACKED);
  if (changes.length > 0) await logCategory(user, "UPDATE", after, changes);

  return after;
};

export const deleteCategoryService = async (id, user) => {
  assertValidId(id);

  if (await Menu.exists({ category: id })) {
    throw new AppError(
      "This category still has items. Delete them first, or make it inactive.",
      409,
    );
  }

  const category = await Category.findByIdAndDelete(id);
  assertFound(category);
  const deleted = toCategory(category);
  await logCategory(user, "DELETE", deleted);

  return deleted;
};
