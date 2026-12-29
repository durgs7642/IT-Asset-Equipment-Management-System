import z from "zod";

const categoryNameSchema = z.string()
    .trim()
    .min(1, "Category name is required.")
    .max(120, "Category name must not exceed 120 characters.");

const categoryDescriptionSchema = z.string()
    .trim()
    .nullable()
    .optional()
    .transform((value) => value || null);


export const createCategorySchema = z.object({
    name: categoryNameSchema,
    description: categoryDescriptionSchema,
}).strict();

export const updateCategorySchema = createCategorySchema;

export const updateCategoryStatusSchema = z.object({
    is_active: z.boolean(),
}).strict();

export const categoryIdSchema = z.object({
    id: z.uuid("Invalid asset category ID."),
}).strict();