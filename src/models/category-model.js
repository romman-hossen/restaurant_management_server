import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, trim: true, lowercase: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    imageUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Names are unique ignoring upper/lower case: "Pizza" and "pizza" are the same.
categorySchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
// Categories made before slugs existed have none, so those are left out.
categorySchema.index({ slug: 1 }, { unique: true, sparse: true });

const Category = mongoose.model("Category", categorySchema);

export default Category;
