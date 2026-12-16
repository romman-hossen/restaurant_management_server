import { z } from "zod";

const name = z.string().trim().min(2).max(50);
const description = z.string().trim().max(300);

export const createCategorySchema = z.object({
  name,
  description: description.optional(),
});

export const updateCategorySchema = z
  .object({
    name: name.optional(),
    description: description.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send a name or a description to update",
  });
