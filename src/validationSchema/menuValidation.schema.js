import { z } from "zod";

export const MAX_IMAGE_BYTES = 500 * 1024;

// The first bytes of a file tell what it really is, whatever the label says.
const SIGNATURES = {
  "image/jpeg": (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  "image/png": (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  "image/webp": (b) =>
    b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
};

// Turns "data:image/webp;base64,...." into the bytes we store.
const image = z.string().transform((value, ctx) => {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  const data = match ? Buffer.from(match[2], "base64") : null;

  if (!match || !SIGNATURES[match[1]](data)) {
    ctx.addIssue({ code: "custom", message: "Use a JPG, PNG or WEBP image" });
    return z.NEVER;
  }

  if (data.length > MAX_IMAGE_BYTES) {
    ctx.addIssue({ code: "custom", message: "Image must be 500 KB or smaller" });
    return z.NEVER;
  }

  return { data, contentType: match[1] };
});

const price = z.number().min(0).max(1_000_000);

const variants = z
  .array(z.object({ name: z.string().trim().min(1).max(40), price }))
  .max(10)
  .refine((list) => new Set(list.map((v) => v.name.toLowerCase())).size === list.length, {
    message: "Each option needs a different name",
  });

const fields = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(1).max(60),
  description: z.string().trim().max(1000),
  basePrice: price,
  taxRate: z.number().min(0).max(100),
  variants,
  isAvailable: z.boolean(),
  image,
  imageUrl: z.url({ protocol: /^https?$/, error: "Use a link that starts with http" }).max(1000),
});

export const createMenuSchema = fields
  .partial()
  .required({ name: true, category: true })
  .refine((data) => data.image || data.imageUrl, {
    message: "Please choose an image",
    path: ["image"],
  });

export const updateMenuSchema = fields
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send something to update",
  });

export const rateMenuSchema = z.object({ stars: z.number().int().min(1).max(5) });

export const listMenuSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
  // "shop" leaves out items of inactive categories
  scope: z.literal("shop").optional(),
  sort: z.literal("popular").optional(),
  search: z.string().trim().max(100).optional(),
  category: z.string().regex(/^[a-f0-9]{24}$/i, "not a category id").optional(),
  status: z.enum(["available", "unavailable"]).optional(),
});
