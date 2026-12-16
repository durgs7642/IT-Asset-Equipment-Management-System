
import "dotenv/config";

import fs from "node:fs/promises";
import { pool } from "../config/db.js";

const SEEDS_DIRECTORY = new URL(
  "../../database/seeds/",
  import.meta.url
);

/**
 * Read seed SQL files in sequential order.
 */
const getSeedFiles = async () => {
  const files = await fs.readdir(SEEDS_DIRECTORY);

  const seedFiles = files
    .filter((file) => file.endsWith(".sql"))
    .sort();

  return seedFiles;
};

/**
 * Create seed execution history table.
 */
const createSeedHistoryTable = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS seed_runs (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

/**
 * Execute a single seed file.
 */
const executeSeed = async (client, file) => {
  const result = await client.query(
    `SELECT id FROM seed_runs WHERE name = $1`,
    [file]
  );

  if (result.rowCount > 0) {
    console.log(`Already executed, skipping: ${file}`);
    return;
  }

  const sql = await fs.readFile(
    new URL(file, SEEDS_DIRECTORY),
    "utf8"
  );

  await client.query("BEGIN");

  try {
    // Execute all SQL statements in this seed file.
    await client.query(sql);

    // Record successful execution.
    await client.query(
      `INSERT INTO seed_runs (name) VALUES ($1)`,
      [file]
    );

    await client.query("COMMIT");

    console.log(`Seed completed: ${file}`);
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(`Seed failed: ${file}`);

    throw error;
  }
};

/**
 * Main seed runner.
 */
const runSeeds = async () => {
  const client = await pool.connect();

  try {
    console.log("Starting reference data seeding...");

    await createSeedHistoryTable(client);

    const seedFiles = await getSeedFiles();

    if (seedFiles.length === 0) {
      console.log("No seed files found.");
      return;
    }

    console.log(`Found ${seedFiles.length} seed files.`);

    for (const file of seedFiles) {
      await executeSeed(client, file);
    }

    console.log("All reference data seeds completed successfully.");
  } finally {
    client.release();
  }
};

// Run the seed process.
runSeeds()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
