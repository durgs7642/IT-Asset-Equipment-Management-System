import { pool } from "../config/db.js";

import {verifyAccessToken} from "../utils/jwt.js";

import { clearAccessCookieOptions } from "../config/cookies.js";

export const authenticate = async (req, res, next) => {
    const token = req.cookies?.access_token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login.",
        });
    }

    let payload;

    try {
        payload = verifyAccessToken(token);
    } catch (error) {
        res.clearCookie(
            "access_token",
            clearAccessCookieOptions
        );

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token.",
        });
    }

    if (
        typeof payload !== "object" ||
        typeof payload.sub !== "string"
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token.",
        });
    }

    try {
        
        const result = await pool.query(
            `
      SELECT
        u.id,
        u.full_name,
        u.email,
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

      WHERE u.id = $1

      GROUP BY u.id
      `,
            [payload.sub]
        );

        const user = result.rows[0];

        if (!user || !user.is_active) {
            res.clearCookie(
                "access_token",
                clearAccessCookieOptions
            );

            return res.status(401).json({
                success: false,
                message: "User account is unavailable.",
            });
        }

       
        req.user = user;

        next();
    } catch (error) {
        next(error);
    }
};