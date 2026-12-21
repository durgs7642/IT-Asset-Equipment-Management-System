import { email } from "zod";

export const acquireSeedLock = async (clientInformation, lockKey) => {
    await client.query(
        "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
        [lockKey]
    );
};

export const findAccountByEmail = async (client, email, role) => {
    const result = await client.query(
        `SELECT
            u.id,
            u.is_active,
            EXISTS (
                SELECT 1
                FROM user_roles ur
                JOIN roles r ON r.id = ur.role_id
                WHERE ur.user_id = u.id
                  AND r.code = $2
            ) AS has_role
         FROM users u
         WHERE LOWER(u.email) = $1
         FOR UPDATE`,
         [email, role]
    );
    return result.rows[0] || null;
}

export const findRoleByCode = async (client, roleCode) => {
    const result = await client.query(
        `SELECT id
         FROM roles
         WHERE code = $1
         LIMIT 1`,
        [roleCode]
    )
    return result.rows[0] || null; 
}

export const createAccount = async (client, account) => {
    const result = await client.query(
        `INSERT INTO users (
            full_name,
            email,
            password_hash,
            is_active,
            requested_role
        )
        VALUES ($1, $2, $3, TRUE, $4)
        RETURNING id`,
        [
            account.name,
            account.email,
            account.passwordHash,
            account.role
        ]
    )
    return result.rows[0];
}

export const assignRole = async (client, userId, roleId) => {
    await client.query(
        `INSERT INTO user_roles (user_id, role_id)
         VALUES ($1, $2)`,
        [userId, roleId]
    )
};