import bcrypt from "bcrypt";
import { z } from "zod";

import { pool } from "../config/db.js";

import { signAccessToken } from "../utils/jwt.js";

import {
    accessCookieOptions,
    clearAccessCookieOptions,
} from "../config/cookies.js";


const loginSchema = z.object({
    email: z.string()
        .trim()
        .email()
        .max(254),

    password: z.string()
        .min(1)
        .refine(
            (value) => Buffer.byteLength(value, "utf8") <= 72,
            "Password is too long."
        ),
});


export const login = async (req, res, next) => {
    try {
        
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login data.",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const email = validation.data.email.toLowerCase();
        const password = validation.data.password;

       
        const result = await pool.query(
            `
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.password_hash,
        u.is_active,

        COALESCE(
          ARRAY_AGG(DISTINCT r.code::text)
            FILTER (WHERE r.code IS NOT NULL),
          ARRAY[]::text[]
        ) AS roles

      FROM users u

      LEFT JOIN user_roles ur
        ON ur.user_id = u.id

      LEFT JOIN roles r
        ON r.id = ur.role_id

      WHERE LOWER(u.email) = $1

      GROUP BY u.id
      `,
            [email]
        );

        const user = result.rows[0];

        
        const passwordMatches = user
            ? await bcrypt.compare(password, user.password_hash)
            : false;

        if (!user || !user.is_active || !passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        await pool.query(
            `
            UPDATE users
            SET last_login_at = NOW(),
                updated_at = NOW()
            WHERE id = $1
      `,
            [user.id]
        );

        
        const token = signAccessToken(user.id);

       
        res.cookie(
            "access_token",
            token,
            accessCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",

            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                roles: user.roles,
            },
        });

    } catch (error) {
        next(error);
    }
};


export const getMe = (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user.id,
            full_name: req.user.full_name,
            email: req.user.email,
            roles: req.user.roles,
        },
    });
};



export const logout = (req, res) => {
    res.clearCookie(
        "access_token",
        clearAccessCookieOptions
    );

    return res.status(200).json({
        success: true,
        message: "Logout successful.",
    });
};