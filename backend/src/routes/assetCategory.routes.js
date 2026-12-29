import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
    getAllCategories,
    getCategoryDetails,
    createNewCategory,
    updateCategoryDetails,
    updateCategoryActiveStatus,
} from "../controllers/assetCategory.controller.js";

const router = express.Router();

router.use( authenticate, authorizeRoles("ADMIN"));

router.get("/", getAllCategories);
router.get("/:id", getCategoryDetails);
router.post("/", createNewCategory);
router.put("/:id", updateCategoryDetails);
router.patch("/:id/status", updateCategoryActiveStatus);

export default router;