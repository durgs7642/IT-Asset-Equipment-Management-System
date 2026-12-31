import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { pool } from "./config/db.js";

import authRoutes from "./routes/auth.routes.js";

import { authenticate } from "./middleware/authenticate.js";
import { authorizeRoles } from "./middleware/authorizeRoles.js";
import departmentRoutes from "./routes/department.routes.js";
import userRoutes from "./routes/user.routes.js";
import assetCategoryRoutes from "./routes/assetCategory.routes.js";
import assetRoutes from "./routes/asset.routes.js";
import equipmentRequestRoutes from "./routes/equipmentRequest.routes.js";



const app = express();


app.use(helmet());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "IT Asset Management API is running",
    });
});



app.get("/api/health/db", async (req, res, next) => {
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
        next(error);
    }
});



app.use("/api/auth", authRoutes);
app.use("/api/admin/departments", departmentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", assetCategoryRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/equipment-requests", equipmentRequestRoutes);


app.get(
    "/api/admin/check",
    authenticate,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin! You have access.",
            user: {
                name: req.user.full_name,
                roles: req.user.roles,
            },
        });
    }
);



app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found.",
    });
});



app.use((error, req, res, next) => {
    console.error("Server error:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        success: false,
        message: "Internal server error.",
    });
});



const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});