
import { pool } from "../config/db.js";

export const findUserWithRolesById = async (userId) => {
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
        [userId]
    );

    return result.rows[0] || null;
};
