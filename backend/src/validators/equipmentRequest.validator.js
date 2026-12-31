import { z } from "zod";

export const EQUIPMENT_REQUEST_TYPES = [
    "NEW_EQUIPMENT",
    "REPLACEMENT",
    "ACCESSORY",
];


export const EQUIPMENT_REQUEST_STATUSES = [
    "PENDING",
    "APPROVED",
    "REJECTED",
    "CANCELLED",
    "FULFILLED",
];


const MAX_TITLE_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_REVIEW_NOTES_LENGTH = 1000;
const MAX_QUANTITY = 100;


export const equipmentRequestIdSchema = z.object({
    id: z.string().uuid("Invalid equipment request ID."),
});


export const createEquipmentRequestSchema = z
    .object({
        category_id: z
            .string()
            .uuid("Invalid asset category ID."),

        request_type: z.enum(EQUIPMENT_REQUEST_TYPES),
        title: z
            .string()
            .trim()
            .min(1, "Request title is required.")
            .max(
                MAX_TITLE_LENGTH,
                "Request title cannot exceed 160 characters."
            ),

        description: z
            .string()
            .trim()
            .min(1, "Request description is required.")
            .max(
                MAX_DESCRIPTION_LENGTH,
                "Description cannot exceed 2000 characters."
            ),

        quantity: z
            .number()
            .int("Quantity must be an integer.")
            .min(1, "Quantity must be at least 1.")
            .max(
                MAX_QUANTITY,
                "Quantity cannot exceed 100."
            )
            .default(1),

        replacement_asset_id: z
            .string()
            .uuid("Invalid replacement asset ID.")
            .nullable()
            .optional(),

    })
    .strict()
    .superRefine((data, ctx) => {

        if (data.request_type === "REPLACEMENT") {
            if (!data.replacement_asset_id) {
                ctx.addIssue({
                    code: "custom",
                    path: ["replacement_asset_id"],
                    message:
                        "Existing asset is required for a replacement request.",
                });
            }

            if (data.quantity !== 1) {
                ctx.addIssue({
                    code: "custom",
                    path: ["quantity"],
                    message:
                        "Replacement request quantity must be exactly 1.",
                });
            }

        } else if (data.replacement_asset_id != null) {
            ctx.addIssue({
                code: "custom",
                path: ["replacement_asset_id"],
                message:
                    "Replacement asset is only allowed for replacement requests.",
            });

        }
    });


export const approveEquipmentRequestSchema = z
    .object({

        review_notes: z
            .string()
            .trim()
            .max(
                MAX_REVIEW_NOTES_LENGTH,
                "Review notes cannot exceed 1000 characters."
            )
            .nullable()
            .optional(),

    })
    .strict();


export const rejectEquipmentRequestSchema = z
    .object({

        review_notes: z
            .string()
            .trim()
            .min(1, "Rejection reason is required.")
            .max(
                MAX_REVIEW_NOTES_LENGTH,
                "Rejection reason cannot exceed 1000 characters."
            ),

    })
    .strict();


export const cancelEquipmentRequestSchema = z.object({}).strict();