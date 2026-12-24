import { z } from "zod";

const emailSchema = z.string()
    .trim()
    .email("Invalid email address")
    .max(254, "Email cannot exceed 254 characters");


const fullNameSchema = z.string()
    .trim()
    .min(1, "Employee name is required")
    .max(160, "Employee name cannot exceed 160 characters");

const departmentIdSchema = z.string()
    .uuid("Invalid department ID");

const roleSchema = z.enum([
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
    "EMPLOYEE"
]);


export const createUserSchema = z.object({
    employee_code: z.string()
        .trim()
        .min(1)
        .max(50)
        .optional()
        .nullable(),
    
    full_name: fullNameSchema,
    email: emailSchema,
    password: z.string()
        .min(8, "Password must contain at leat 8 characters")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password must not exceed 72 UTF-8 bytes"
        ),
    
    department_id: departmentIdSchema.nullable().optional(),

    roles: z.array(roleSchema)
        .min(1, "At leat one role must be assigned")
        .max(4)
        .refine(
            roles => new Set(roles).size === roles.length,
            "Duplicate roles are not allowed"
        )
});



export const updateUserSchema = z.object({

    employee_code: z.string()
        .trim()
        .min(1)
        .max(50)
        .nullable(),

    full_name: fullNameSchema,
    email: emailSchema,
    department_id: departmentIdSchema.nullable()

});


export const updateUserStatusSchema = z.object({

    is_active: z.boolean({
        error: "Valid account status is required"
    })
});


export const updateUserRolesSchema = z.object({

    roles: z.array(roleSchema)
        .min(1, "At leat one role must be assigned")
        .max(4)
        .refine(
            roles => new Set(roles).size === roles.length,
            "Duplicate roles are not allowed"
        )
});

    
