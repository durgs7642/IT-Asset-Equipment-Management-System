import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
    getAllCategories,
    getCategoryDetails,
    getActiveCategoryList,
    createNewCategory,
    updateCategoryDetails,
    updateCategoryActiveStatus,
} from "../controllers/assetCategory.controller.js";

const router = express.Router();

router.use(authenticate);

router.get(
    "/active",
    authorizeRoles("ADMIN", "IT_MANAGER", "IT_SUPPORT", "EMPLOYEE"),
    getActiveCategoryList
);


router.use(authorizeRoles("ADMIN"));

router.get("/", getAllCategories);
router.get("/:id", getCategoryDetails);
router.post("/", createNewCategory);
router.put("/:id", updateCategoryDetails);
router.patch("/:id/status", updateCategoryActiveStatus);

export default router;