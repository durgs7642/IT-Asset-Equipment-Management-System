import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

import {
    getAllAssets,
    getAssetDetails,
    createNewAsset,
    updateAssetDetails,
    updateAssetLifecycleStatus,
} from "../controllers/asset.controller.js";


const router = express.Router();

router.use(authenticate);

const canViewAssets = authorizeRoles(
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT"
);

const canManageAssets = authorizeRoles(
    "ADMIN",
    "IT_MANAGER"
);


router.get( "/", canViewAssets, getAllAssets);
router.get( "/:id", canViewAssets, getAssetDetails);
router.post( "/", canManageAssets, createNewAsset);
router.put( "/:id", canManageAssets, updateAssetDetails);
router.patch( "/:id/status", canManageAssets, updateAssetLifecycleStatus);


export default router;