import { z } from "zod";


export const ASSET_CONDITIONS = [
    "NEW",
    "GOOD",
    "FAIR",
    "POOR",
    "DAMAGED",
];


export const ASSET_STATUSES = [
    "AVAILABLE",
    "ALLOCATED",
    "UNDER_MAINTENANCE",
    "RETIRED",
];



const requiredString = (fieldName, maxLength) => z.string()
        .trim()
        .min(1, `${fieldName} is required.`)
        .max(
            maxLength,
            `${fieldName} must not exceed ${maxLength} characters.`
        );


const optionalString = (fieldName, maxLength) => z
        .string()
        .trim()
        .max(
            maxLength,
            `${fieldName} must not exceed ${maxLength} characters.`
        )
        .nullable()
        .optional()
        .transform((value) => value || null);


const assetCodeSchema = requiredString(
    "Asset code",
    50
);


const serialNumberSchema = requiredString(
    "Serial number",
    150
);


const assetNameSchema = requiredString(
    "Asset name",
    160
);


const categoryIdSchema = z
    .uuid("Invalid asset category ID.")
    .transform((value) => value.toLowerCase());


const brandSchema = optionalString(
    "Brand",
    100
);


const modelSchema = optionalString(
    "Model",
    150
);


const descriptionSchema = z.string()
    .trim()
    .nullable()
    .optional()
    .transform((value) => value || null);


const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};


const purchaseDateSchema = z
    .iso.date("Purchase date must be a valid date in YYYY-MM-DD format.")
    .refine(
        (value) => value <= getTodayDate(),
        {
            message: "Purchase date cannot be in the future.",
        }
    );


const warrantyExpiryDateSchema = z
    .iso.date(
        "Warranty expiry date must be a valid date in YYYY-MM-DD format."
    )
    .nullable()
    .optional()
    .transform((value) => value ?? null);



const conditionSchema = z.enum(
    ASSET_CONDITIONS,
    {
        error: "Invalid asset condition.",
    }
);


const statusSchema = z.enum(
    ASSET_STATUSES,
    {
        error: "Invalid asset status.",
    }
);


const assetFields = {
    asset_code: assetCodeSchema,
    serial_number: serialNumberSchema,
    category_id: categoryIdSchema,
    name: assetNameSchema,
    brand: brandSchema,
    model: modelSchema,
    description: descriptionSchema,
    purchase_date: purchaseDateSchema,
    warranty_expiry_date: warrantyExpiryDateSchema,
    condition: conditionSchema,
};


const validateWarrantyDate = (data, ctx) => {

    if (
        data.warranty_expiry_date &&
        data.warranty_expiry_date < data.purchase_date
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["warranty_expiry_date"],
            message:
                "Warranty expiry date cannot be before purchase date.",
        });
    }
};



export const createAssetSchema = z
    .object(assetFields)
    .strict()
    .superRefine(validateWarrantyDate);


export const updateAssetSchema = createAssetSchema;



export const updateAssetStatusSchema = z
    .object({
        status: statusSchema,
    })
    .strict();



export const assetIdSchema = z
    .object({
        id: z
            .uuid("Invalid asset ID.")
            .transform((value) => value.toLowerCase()),
    })
    .strict();