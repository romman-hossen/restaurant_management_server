// "Fast Food!" -> "fast-food". Bangla letters are kept.
export const slugify = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");

// Lets a search for "a+b" look for exactly those letters
export const searchFilter = (text) => {
  const pattern = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  return { $or: [{ name: pattern }, { description: pattern }] };
};
