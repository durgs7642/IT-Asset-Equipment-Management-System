
import "dotenv/config";

import fs from "node:fs/promises";
import { pool } from "../config/db.js";

import {
  createSeedHistoryTable,
  isSeedExecuted,
  recordSeedExecution,
} from "../src/models/seedModel.js";

const SEEDS_DIRECTORY = new URL(
  "../../database/seeds/",
  import.meta.url
);


const getSeedFiles = async () => {
  const files = await fs.readdir(SEEDS_DIRECTORY);

  return files
    .filter((file) => file.endsWith(".sql"))
    .sort();
};

 
const executeSeed = async (client, file) => {
  const alreadyExecuted = await isSeedExecuted(client, file);

  if (alreadyExecuted) {
    console.log(`Already executed, skipping: ${file}`);
    return;
  }

  const sql = await fs.readFile(
    new URL(file, SEEDS_DIRECTORY),
    "utf8"
  );

  await client.query("BEGIN");

  try {
   
    await client.query(sql);

  
    await recordSeedExecution(client, file);

    await client.query("COMMIT");

    console.log(`Seed completed: ${file}`);
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(`Seed failed: ${file}`);

    throw error;
  }
};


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

    console.log(
      "All reference data seeds completed successfully."
    );
  } finally {
    client.release();
  }
};


runSeeds()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
