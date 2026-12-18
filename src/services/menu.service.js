import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import { searchFilter } from "../common/text.js";
import Category from "../models/category-model.js";
import Menu from "../models/menu-model.js";
import Order from "../models/order-model.js";
import Rating from "../models/rating-model.js";
import { findChanges, recordChange } from "./audit.service.js";
import { findOrCreateCategory } from "./category.service.js";
import { getRatings } from "./rating.service.js";

const TRACKED = [
  "name",
  "category",
  "description",
  "basePrice",
  "taxRate",
  "variants",
  "isAvailable",
];

const toItem = (item, ratings) => ({
  id: item._id.toString(),
  name: item.name,
  category: item.category?.name ?? "",
  description: item.description,
  basePrice: item.basePrice,
  taxRate: item.taxRate,
  variants: item.variants.map(({ name, price }) => ({ name, price })),
  isAvailable: item.isAvailable,
  // The number at the end changes on every edit, so browsers reload the picture
  imageUrl: item.imageUrl || `/menu/${item._id}/image?v=${item.updatedAt.getTime()}`,
  ...(ratings && (ratings.get(item._id.toString()) ?? { rating: 0, ratingCount: 0 })),
});

const assertFound = (item) => {
  if (!item) throw new AppError("Item not found", 404);
};

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid item id", 400);
  }
};

const findItem = (id) =>
  Menu.findById(id).select("-image.data").populate("category", "name");

// The same food cannot be in one category twice
const assertNameIsFree = async (name, category, exceptId) => {
  const taken = await Menu.exists({ name, category, _id: { $ne: exceptId } }).collation({
    locale: "en",
    strength: 2,
  });
  if (taken) throw new AppError("This item already exists in this category", 409);
};

const logItem = (user, action, item, changes) =>
  recordChange(user, {
    action,
    entity: "MenuItem",
    entityId: item.id,
    entityName: item.name,
    changes,
  });

export const createMenuItemService = async (data, user) => {
  const category = await findOrCreateCategory(data.category, user);
  await assertNameIsFree(data.name, category._id);

  const created = await Menu.create({
    ...data,
    category: category._id,
    imageUrl: data.image ? "" : data.imageUrl,
  });

  const item = toItem(await findItem(created._id));
  await logItem(user, "CREATE", item);

  return item;
};

// How many of each item were ordered, most first
const getPopularIds = async () => {
  const rows = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.menuItem", sold: { $sum: "$items.quantity" } } },
    { $sort: { sold: -1, _id: -1 } },
  ]);
  return rows.map((row) => String(row._id));
};

// Newest first, or most ordered first. The picture bytes are left out so the
// list stays small.
export const getMenuItemsService = async ({ limit, scope, sort, search, category, status }) => {
  const filter = search ? searchFilter(search) : {};
  if (category) filter.category = category;
  if (status) filter.isAvailable = status === "available";
  if (scope === "shop") {
    const hidden = await Category.distinct("_id", { isActive: false });
    filter.$and = [{ category: { $nin: hidden } }];
  }

  const query = Menu.find(filter)
    .select("-image.data")
    .sort({ _id: -1 })
    .populate("category", "name");

  if (sort !== "popular") {
    if (limit) query.limit(limit);
    const [newest, ratings] = await Promise.all([query, getRatings()]);
    return newest.map((item) => toItem(item, ratings));
  }

  // Items nobody ordered yet come last, newest first
  const [items, popular, ratings] = await Promise.all([query, getPopularIds(), getRatings()]);
  const rank = new Map(popular.map((id, index) => [id, index]));
  const place = (item) => rank.get(item._id.toString()) ?? Infinity;

  return items
    .map((item) => ({ item, place: place(item) }))
    .sort((a, b) => (a.place === b.place ? 0 : a.place - b.place))
    .slice(0, limit)
    .map(({ item }) => toItem(item, ratings));
};

export const getMenuItemService = async (id) => {
  assertValidId(id);

  const item = await findItem(id);
  assertFound(item);

  return toItem(item, await getRatings({ menuItem: item._id }));
};

export const getMenuImageService = async (id) => {
  assertValidId(id);

  const item = await Menu.findById(id).select("image");
  if (!item?.image?.data) {
    throw new AppError("Image not found", 404);
  }

  return item.image;
};

export const updateMenuItemService = async (id, data, user) => {
  assertValidId(id);

  const current = await findItem(id);
  assertFound(current);
  const before = toItem(current);

  const { category, image, imageUrl, ...rest } = data;
  const update = { $set: rest };

  if (category) update.$set.category = (await findOrCreateCategory(category, user))._id;
  if (rest.name || category) {
    await assertNameIsFree(
      rest.name ?? current.name,
      update.$set.category ?? current.category?._id,
      id,
    );
  }

  if (image) {
    Object.assign(update.$set, { image, imageUrl: "" });
  } else if (imageUrl) {
    update.$set.imageUrl = imageUrl;
    update.$unset = { image: 1 };
  }

  await Menu.updateOne({ _id: id }, update, { runValidators: true });
  const saved = await findItem(id);
  assertFound(saved);
  const item = toItem(saved);

  const changes = findChanges(before, item, TRACKED);

  if (image || (imageUrl && imageUrl !== current.imageUrl)) {
    changes.push({ field: "image", from: "old picture", to: "new picture" });
  }

  if (changes.length > 0) {
    const onlyAvailability = changes.length === 1 && changes[0].field === "isAvailable";
    await logItem(user, onlyAvailability ? "STATUS_CHANGE" : "UPDATE", item, changes);
  }

  return item;
};

export const deleteMenuItemService = async (id, user) => {
  assertValidId(id);

  const item = await Menu.findByIdAndDelete(id).select("name");
  assertFound(item);
  await Rating.deleteMany({ menuItem: id });
  await logItem(user, "DELETE", { id, name: item.name });

  return { id };
};
