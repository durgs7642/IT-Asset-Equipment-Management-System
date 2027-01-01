import { z } from "zod";


export const ASSET_ASSIGNMENT_STATUSES = [
    "PENDING_HANDOVER",
    "ACTIVE",
    "RETURNED",
    "CANCELLED",
];

const optionalNotesSchema = z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters.")
    .nullable()
    .optional()
    .transform((value) => value || null);

export const assetAssignmentIdSchema = z
    .object({
        id: z.string().uuid("Invalid asset assignment ID."),
    })
    .strict();


export const createAssetAssignmentSchema = z
    .object({
        asset_id: z
            .string()
            .uuid("Invalid asset ID."),

        assigned_to: z
            .string()
            .uuid("Invalid employee ID."),

        equipment_request_id: z
            .string()
            .uuid("Invalid equipment request ID.")
            .nullable()
            .optional()
            .transform((value) => value ?? null),

        allocation_notes: optionalNotesSchema,

    })
    .strict();

export const handoverAssetAssignmentSchema = z
    .object({
        handover_notes: optionalNotesSchema,
    })
    .strict();


export const cancelAssetAssignmentSchema = z
    .object({
        cancellation_reason: z
            .string()
            .trim()
            .min(1, "Cancellation reason is required.")
            .max(
                1000,
                "Cancellation reason cannot exceed 1000 characters."
            ),

    })
    .strict();