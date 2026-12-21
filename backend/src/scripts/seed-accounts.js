
import "dotenv/config";

import bcrypt from "bcrypt";
import { z } from "zod";
import { pool } from "../src/config/db.js";

import {
    acquireSeedLock,
    findAccountByEmail,
    findRoleByCode,
    createAccount,
    assignRole,
} from "../src/models/accountModel.js";

const accountSchema = z.object({
    name: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(254),
    password: z.string().min(1).refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 UTF-8 bytes"
    ),
});

const accountDefinitions = [
    { role: "ADMIN", prefix: "ADMIN" },
    { role: "IT_MANAGER", prefix: "IT_MANAGER" },
    { role: "IT_SUPPORT", prefix: "IT_SUPPORT" },
];

function getAccountsFromEnvironment() {
    const accounts = accountDefinitions.map(({ role, prefix }) => {
        const validation = accountSchema.safeParse({
            name: process.env[`${prefix}_NAME`],
            email: process.env[`${prefix}_EMAIL`],
            password: process.env[`${prefix}_PASSWORD`],
        });

        if (!validation.success) {
            throw new Error(
                `Set ${prefix}_NAME, a valid ${prefix}_EMAIL, and ${prefix}_PASSWORD (up to 72 UTF-8 bytes) in backend/.env.`
            );
        }

        return {
            ...validation.data,
            email: validation.data.email.toLowerCase(),
            role,
        };
    });

    if (
        new Set(accounts.map((account) => account.email)).size !==
        accounts.length
    ) {
        throw new Error(
            "Each seeded account must use a different email address."
        );
    }

    return accounts;
}

async function seedAccounts() {
    const accounts = getAccountsFromEnvironment();
    const client = await pool.connect();

    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        for (const account of accounts) {
            await acquireSeedLock(
                client,
                `${account.role}-seed:${account.email}`
            );

            const existingUser = await findAccountByEmail(
                client,
                account.email,
                account.role
            );

            if (existingUser) {
                if (!existingUser.is_active || !existingUser.has_role) {
                    throw new Error(
                        `The configured ${account.role} email already belongs to an inactive or differently assigned account; no changes were made.`
                    );
                }

                console.log(
                    `${account.role} account already exists; no changes made.`
                );

                continue;
            }

            const role = await findRoleByCode(client, account.role);

            if (!role) {
                throw new Error(
                    `${account.role} role is missing; run npm run db:seed first.`
                );
            }

            const passwordHash = await bcrypt.hash(
                account.password,
                12
            );

            const user = await createAccount(client, {
                ...account,
                passwordHash,
            });

            await assignRole(client, user.id, role.id);
        }

        await client.query("COMMIT");
        transactionStarted = false;

        console.log("Account seeding completed successfully.");

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Could not roll back account seed:",
                    rollbackError.message
                );
            }
        }

        throw error;

    } finally {
        client.release();
    }
}

seedAccounts()
    .catch((error) => {
        console.error("Account seeding failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
