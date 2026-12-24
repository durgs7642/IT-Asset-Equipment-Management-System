
import { pool } from "../config/db.js";


export const findAllUsers = async () => {
    const result = await pool.query(
        `
        SELECT
            u.id,
            u.employee_code,
            u.full_name,
            u.email,
            u.department_id,
            d.name AS department_name,
            u.is_active,
            u.last_login_at,
            u.created_at,
            u.updated_at,
            
            COALESCE(
                ARRAY_AGG(DISTINCT r.code)
                FILTER (WHERE r.code IS NOT NULL),
                ARRAY[]::VARCHAR[]
                ) AS roles
        
        FROM users u
        LEFT JOIN departments d
            ON d.id = u.department_id
        LEFT JOIN user_roles ur
            ON ur.user_id = u.id
        LEFT JOIN roles r
            ON r.id = ur.role_id
        
        GROUP BY u.id, d.name
        
        ORDER BY u.created_at DESC`
    );

    return result.rows;
}


export const findUserById = async (userId) => {
    const result = await pool.query(
        `
        SELECT
            u.id,
            u.employee_code,
            u.full_name,
            u.email,
            u.department_id,
            d.name AS department_name,
            u.is_active,
            u.last_login_at,
            u.created_at,
            u.updated_at,
            
            COALESCE(
                ARRAY_AGG(DISTINCT r.code)
                FILTER (WHERE r.code IS NOT NULL),
                ARRAY[]::VARCHAR[]
            ) AS roles
        
        FROM users u
        
        LEFT JOIN departments d
            ON d.id = u.department_id
        LEFT JOIN user_roles ur 
            ON ur.user_id = u.id
        LEFT JOIN roles r
            ON r.id = ur.role_id
        
        WHERE u.id = $1
        
        GROUP BY u.id, d.name`,
        [userId]
    );

    return result.rows[0] || null;
};


export const findUserByEmail = async (email, excludeUserId = null) => {
    const result = await pool.query(
        `
        SELECT id, email
        FROM users
        WHERE LOWER(email) = LOWER($1)
          AND ($2::UUID IS NULL OR id <> $2::UUID)
        LIMIT 1`,
        [email, excludeUserId]
    );
    return result.rows[0] || null;
}


export const findRolesByCodes = async (roleCodes) => {
    const result = await pool.query(
        `
        SELECT id, code, name
        FROM roles
        WHERE code = ANY($1::VARCHAR[])
        `,
        [roleCodes]
    );
    
    return result.rows;
};


export const createUser = async (userData) => {
    const client = await pool.connect();

    try{
        await client.query("BEGIN");

        const {
            employeeCode, 
            fullName,
            email,
            passwordHash,
            departmentId,
            roleIds,
            assignedBy
        } = userData;

        const userResult = await client.query(
            `
            INSERT INTO users (
                employee_code,
                full_name,
                email,
                password_hash,
                department_id
            )
            VALUES ($1, $2, $3, $4, $5)
            
            RETURNING id
            `,
            [employeeCode,
                fullName,
                email,
                passwordHash,
                departmentId
            ]
        );
        const userId = userResult.rows[0].id;

        await client.query(
            `
            INSERT INTO user_roles (
            user_id, 
            role_id,
            assigned_by)
            
            SELECT $1, assigned.role_id, $3
            FROM UNNEST($2::UUID[]) AS assigned(role_id)
            `,
            [userId, roleIds, assignedBy]
        );

        await client.query("COMMIT");
        return userId;
    } catch(error){
        await client.query("ROLLBACK");
        throw error;

    } 
    finally {
        client.release();
    }
};


export const updateUser = async (userId, userData) => {
    const {
        employeeCode,
        fullName,
        email,
        departmentId
    } = userData;

    const result = await pool.query(
        `
        UPDATE users
        SET
            employee_code = $1,
            full_name = $2,
            email = $3,
            department_id = $4,
            updated_at = NOW()
        
        WHERE id = $5
        
        RETURNING
            id, 
            employee_code,
            full_name,
            email,
            department_id,
            is_active,
            updated_at
        `,
        [ employeeCode, fullName, email, departmentId, userId]
    );

    return result.rows[0] || null;
};



export const updateUserStatus = async (userId, isActive) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
            ["admin-protection"]
        );

       
        const userResult = await client.query(
            `
            SELECT
                u.id,
                u.is_active,
                EXISTS (
                    SELECT 1
                    FROM user_roles ur
                    JOIN roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id
                      AND r.code = 'ADMIN'
                ) AS is_admin

            FROM users u
            WHERE u.id = $1
            FOR UPDATE
            `,
            [userId]
        );

        if (userResult.rowCount === 0) {
            await client.query("COMMIT");
            return null;
        }

        const user = userResult.rows[0];

        if (user.is_admin && user.is_active && !isActive) {

            const adminCountResult = await client.query(
                `
                SELECT COUNT(*)::INTEGER AS total
                FROM users u
                WHERE u.is_active = TRUE
                  AND u.id <> $1

                  AND EXISTS (
                      SELECT 1
                      FROM user_roles ur
                      JOIN roles r ON r.id = ur.role_id
                      WHERE ur.user_id = u.id
                        AND r.code = 'ADMIN'
                  )
                `,
                [userId]
            );

            if (adminCountResult.rows[0].total === 0) {
                const error = new Error(
                    "Cannot deactivate the last active Admin."
                );

                error.statusCode = 409;
                throw error;
            }
        }

        const result = await client.query(
            `
            UPDATE users

            SET
                is_active = $1,
                updated_at = NOW()

            WHERE id = $2
            RETURNING
                id,
                full_name,
                email,
                is_active,
                updated_at
            `,
            [isActive, userId]
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};




export const updateUserRoles = async ( userId, roleIds, assignedBy ) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
            ["admin-protection"]
        );

        const userResult = await client.query(
            `
            SELECT
                u.id,
                u.is_active,

                EXISTS (
                    SELECT 1
                    FROM user_roles ur
                    JOIN roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id
                      AND r.code = 'ADMIN'
                ) AS is_admin

            FROM users u
            WHERE u.id = $1

            FOR UPDATE
            `,
            [userId]
        );

        if (userResult.rowCount === 0) {
            await client.query("COMMIT");
            return null;
        }

        const user = userResult.rows[0];

        const adminRoleResult = await client.query(
            `
            SELECT id
            FROM roles
            WHERE code = 'ADMIN'
            `,
        );

        const adminRoleId = adminRoleResult.rows[0]?.id;

        const hasAdminRole = adminRoleId ? roleIds.some(
                id => id.toLowerCase() === adminRoleId.toLowerCase()
            ) : false;

        if (
            user.is_active &&
            user.is_admin &&
            !hasAdminRole
        ) {

            const adminCountResult = await client.query(
                `
                SELECT COUNT(*)::INTEGER AS total
                FROM users u
                WHERE u.is_active = TRUE
                  AND u.id <> $1

                  AND EXISTS (
                      SELECT 1
                      FROM user_roles ur
                      JOIN roles r ON r.id = ur.role_id
                      WHERE ur.user_id = u.id
                        AND r.code = 'ADMIN'
                  )
                `,
                [userId]
            );

            if (adminCountResult.rows[0].total === 0) {
                const error = new Error(
                    "Cannot remove the ADMIN role from the last active Admin."
                );

                error.statusCode = 409;
                throw error;
            }
        }

        await client.query(
            `
            DELETE FROM user_roles
            WHERE user_id = $1
            `,
            [userId]
        );

        if (roleIds.length > 0) {
            await client.query(
                `
                INSERT INTO user_roles (
                    user_id,
                    role_id,
                    assigned_by
                )

                SELECT $1, assigned.role_id, $3
                FROM UNNEST($2::UUID[]) AS assigned(role_id)
                `,
                [userId, roleIds, assignedBy]
            );
        }

        await client.query("COMMIT");

        return true;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};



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
