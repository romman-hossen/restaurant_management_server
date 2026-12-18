import mongoose from "mongoose";
import { AppError } from "../common/index.js";
import Menu from "../models/menu-model.js";
import Order from "../models/order-model.js";
import Rating from "../models/rating-model.js";

// Item id -> { rating: 4.5, ratingCount: 12 }. Items nobody rated are left out.
export const getRatings = async (filter = {}) => {
  const rows = await Rating.aggregate([
    { $match: filter },
    { $group: { _id: "$menuItem", average: { $avg: "$stars" }, count: { $sum: 1 } } },
  ]);

  return new Map(
    rows.map(({ _id, average, count }) => [
      _id.toString(),
      { rating: Math.round(average * 10) / 10, ratingCount: count },
    ]),
  );
};

// Item id -> the stars this user gave
export const getStarsOfUser = async (userId) => {
  const ratings = await Rating.find({ user: userId });
  return new Map(ratings.map(({ menuItem, stars }) => [menuItem.toString(), stars]));
};

export const rateItemService = async (id, stars, user) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError("Invalid item id", 400);
  if (!(await Menu.exists({ _id: id }))) throw new AppError("Item not found", 404);

  const eaten = await Order.exists({
    user: user._id,
    status: "completed",
    "items.menuItem": id,
  });
  if (!eaten) throw new AppError("You can rate this food after your order is completed", 403);

  await Rating.updateOne({ menuItem: id, user: user._id }, { stars }, { upsert: true });
  return { itemId: id, stars };
};
