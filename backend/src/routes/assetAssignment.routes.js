import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
    getAllAssetAssignments,
    getMyAssignments,
    getAssetAssignmentDetails,
    createNewAssetAssignment,
    completeAssetHandover,
    cancelPendingAssetAssignment,
    getEligibleEmployees
} from "../controllers/assetAssignment.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/", authorizeRoles("ADMIN", "IT_MANAGER", "IT_SUPPORT"), getAllAssetAssignments);
router.get("/my", authorizeRoles("ADMIN", "IT_MANAGER", "IT_SUPPORT", "EMPLOYEE"), getMyAssignments);
router.get("/employees", authorizeRoles("ADMIN", "IT_MANAGER"), getEligibleEmployees);
router.get("/:id", authorizeRoles("ADMIN", "IT_MANAGER", "IT_SUPPORT", "EMPLOYEE"), getAssetAssignmentDetails);
router.post("/", authorizeRoles("ADMIN", "IT_MANAGER"), createNewAssetAssignment);
router.patch("/:id/handover", authorizeRoles("ADMIN", "IT_MANAGER", "IT_SUPPORT"), completeAssetHandover);
router.patch("/:id/cancel", authorizeRoles("ADMIN", "IT_MANAGER"), cancelPendingAssetAssignment);

export default router;