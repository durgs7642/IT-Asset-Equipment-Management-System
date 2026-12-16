
import "dotenv/config";

import fs from "node:fs/promises";
import crypto from "node:crypto";

import { pool } from "../config/db.js";

const MIGRATIONS_DIRECTORY = new URL(
    "../../database/migrations/",
    import.meta.url
);

const LOCK_NAME = "it-asset-management:migrations";


const generateChecksum = (content) => {
    return crypto
        .createHash("sha256")
        .update(content)
        .digest("hex");
};


const getMigrationFiles = async () => {
    const files = await fs.readdir(MIGRATIONS_DIRECTORY);

    const migrationFiles = files.filter((file) =>
        file.endsWith(".sql")
    );

  
    for (const file of migrationFiles) {
        if (!/^\d{3,}_[a-z0-9_-]+\.sql$/i.test(file)) {
            throw new Error(
                `Invalid migration filename: ${file}. ` +
                "Expected format: 001_create_table.sql"
            );
        }
    }

    
    migrationFiles.sort((a, b) => {
        const numberA = Number(a.split("_")[0]);
        const numberB = Number(b.split("_")[0]);

        return numberA - numberB;
    });

    const migrationNumbers = migrationFiles.map((file) =>
        Number(file.split("_")[0])
    );

    if (new Set(migrationNumbers).size !== migrationNumbers.length) {
        throw new Error("Duplicate migration numbers detected.");
    }

    return migrationFiles;
};


const createMigrationTable = async (client) => {
    await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      checksum CHAR(64) NOT NULL,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};


const executeMigration = async (client, file) => {
    const migrationContent = await fs.readFile(
        new URL(file, MIGRATIONS_DIRECTORY),
        "utf8"
    );

    const checksum = generateChecksum(migrationContent);

  
    const existingMigration = await client.query(
        `
      SELECT checksum
      FROM schema_migrations
      WHERE name = $1
    `,
        [file]
    );

    if (existingMigration.rowCount > 0) {
        const previousChecksum = existingMigration.rows[0].checksum.trim();

        if (previousChecksum !== checksum) {
            throw new Error(
                `Migration ${file} has been modified after execution. ` +
                "Create a new migration instead of editing an executed file."
            );
        }

        console.log(`Already executed, skipping: ${file}`);
        return;
    }

    await client.query("BEGIN");

    try {
      
        await client.query(migrationContent);

        
        await client.query(
            `
        INSERT INTO schema_migrations (name, checksum)
        VALUES ($1, $2)
      `,
            [file, checksum]
        );

        await client.query("COMMIT");

        console.log(`Migration completed: ${file}`);
    } catch (error) {
        await client.query("ROLLBACK");

        console.error(`Migration failed: ${file}`);

        throw error;
    }
};


const runMigrations = async () => {
    const client = await pool.connect();

    let lockAcquired = false;

    try {
        console.log("Starting database migrations...");

       
        await client.query(
            "SELECT pg_advisory_lock(hashtext($1)::bigint)",
            [LOCK_NAME]
        );

        lockAcquired = true;

        await createMigrationTable(client);

        const migrationFiles = await getMigrationFiles();

        if (migrationFiles.length === 0) {
            console.log("No migration files found.");
            return;
        }

        console.log(`Found ${migrationFiles.length} migration files.`);

 
        for (const file of migrationFiles) {
            await executeMigration(client, file);
        }

        console.log("All database migrations completed successfully.");
    } finally {
 
        if (lockAcquired) {
            try {
                await client.query(
                    "SELECT pg_advisory_unlock(hashtext($1)::bigint)",
                    [LOCK_NAME]
                );
            } catch (error) {
                console.error("Could not release migration lock:", error);
            }
        }

        client.release();
    }
};


runMigrations()
    .catch((error) => {
        console.error("Database migration error:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
