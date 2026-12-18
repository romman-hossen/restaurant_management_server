import mongoose from "mongoose";

// A size or option with its own price, for example "Large".
const variantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    basePrice: { type: Number, min: 0, default: 0 },
    taxRate: { type: Number, min: 0, max: 100, default: 0 },
    variants: { type: [variantSchema], default: [] },
    isAvailable: { type: Boolean, default: true },
    // A card has either an uploaded picture or a link to one.
    image: { data: Buffer, contentType: String },
    imageUrl: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Menu = mongoose.model("Menu", menuSchema);

export default Menu;
