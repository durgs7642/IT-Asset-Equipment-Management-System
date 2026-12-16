import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { pool } from "./config/db.js";

const app = express();


app.use(helmet());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());
app.use(morgan("dev"));


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "IT Asset Management API is running",
    });
});


app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT
        current_database() AS database,
        NOW() AS server_time
    `);

        res.status(200).json({
            success: true,
            message: "Database connected successfully",
            data: result.rows[0],
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed",
        });
    }
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});