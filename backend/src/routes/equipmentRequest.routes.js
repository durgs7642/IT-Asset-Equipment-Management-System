import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
    getAllEquipmentRequests,
    getOwnEquipmentRequests,
    getEquipmentRequestDetails,
    createNewEquipmentRequest,
    approveEquipmentRequestDetails,
    rejectEquipmentRequestDetails,
    cancelEquipmentRequestDetails,
} from "../controllers/equipmentRequest.controller.js";


const router = express.Router();

const REQUEST_VIEW_ALL_ROLES = [
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
];

const REQUEST_REVIEW_ROLES = [
    "ADMIN",
    "IT_MANAGER",
];

router.use(authenticate);

router.get("/my",getOwnEquipmentRequests);
router.get("/", authorizeRoles(...REQUEST_VIEW_ALL_ROLES), getAllEquipmentRequests);
router.get( "/:id", getEquipmentRequestDetails);
router.post( "/", createNewEquipmentRequest);
router.patch( "/:id/approve", authorizeRoles(...REQUEST_REVIEW_ROLES), approveEquipmentRequestDetails);
router.patch( "/:id/reject", authorizeRoles(...REQUEST_REVIEW_ROLES), rejectEquipmentRequestDetails);
router.patch( "/:id/cancel", cancelEquipmentRequestDetails);


export default router;