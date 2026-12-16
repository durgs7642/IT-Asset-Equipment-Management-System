import "dotenv/config";

import bcrypt from "bcrypt";
import { z } from "zod";
import { pool } from "../config/db.js";

const adminSchema = z.object({
    name: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(254),
    password: z.string().min(1).refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "ADMIN_PASSWORD must not exceed 72 UTF-8 bytes"
    ),
});

async function seedAdmin() {
    const configResult = adminSchema.safeParse({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
    });

    if (!configResult.success) {
        throw new Error(
            "Set ADMIN_NAME, a valid ADMIN_EMAIL, and ADMIN_PASSWORD (up to 72 UTF-8 bytes) in backend/.env."
        );
    }

    const { name, email, password } = configResult.data;
    const normalizedEmail = email.toLowerCase();
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        await client.query(
            "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
            [`admin-seed:${normalizedEmail}`]
        );

        const existingResult = await client.query(
            `SELECT
                u.id,
                u.is_active,
                EXISTS (
                    SELECT 1
                    FROM user_roles ur
                    JOIN roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id AND r.code = 'ADMIN'
                ) AS is_admin
             FROM users u
             WHERE LOWER(u.email) = $1
             FOR UPDATE`,
            [normalizedEmail]
        );

        const existingUser = existingResult.rows[0];

        if (existingUser) {
            if (!existingUser.is_active || !existingUser.is_admin) {
                throw new Error(
                    "The configured admin email already belongs to an inactive or non-admin account; no changes were made."
                );
            }

            await client.query("COMMIT");
            transactionStarted = false;
            console.log("Admin account already exists; no changes made.");
            return;
        }

        const roleResult = await client.query(
            "SELECT id FROM roles WHERE code = 'ADMIN' LIMIT 1"
        );

        if (roleResult.rowCount === 0) {
            throw new Error("ADMIN role is missing; run npm run db:seed first.");
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const userResult = await client.query(
            `INSERT INTO users (full_name, email, password_hash, is_active)
             VALUES ($1, $2, $3, TRUE)
             RETURNING id`,
            [name, normalizedEmail, passwordHash]
        );

        await client.query(
            `INSERT INTO user_roles (user_id, role_id)
             VALUES ($1, $2)`,
            [userResult.rows[0].id, roleResult.rows[0].id]
        );

        await client.query("COMMIT");
        transactionStarted = false;
        console.log("Admin account seeded successfully.");
    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Could not roll back admin seed:", rollbackError.message);
            }
        }

        throw error;
    } finally {
        client.release();
    }
}

seedAdmin()
    .catch((error) => {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
