import { z } from "zod";
import { atLeastOne } from "./common.schema.js";

const fields = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(60),
    slug: z.string().trim().max(80),
    description: z.string().trim().max(300),
    imageUrl: z.union([
      z.literal(""),
      z.url({ protocol: /^https?$/, error: "Use a link that starts with http" }).max(1000),
    ]),
    isActive: z.boolean(),
  })
  .partial();

export const createCategorySchema = fields.required({ name: true });

export const updateCategorySchema = atLeastOne(fields);

export const listCategorySchema = z.object({
  search: z.string().trim().max(60).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});
