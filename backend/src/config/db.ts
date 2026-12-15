import { Pool } from "pg";

export const pool = new Pool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "it_asset_management",
  });

pool.on("error", (error)=> {
    console.log("Unexpected database error:", error);
});