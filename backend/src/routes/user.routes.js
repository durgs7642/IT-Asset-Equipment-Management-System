import express from "express";

import { authenticate  } from "../middleware/authenticate.js";
import { authorizeRoles} from "../middleware/authorizeRoles.js";

import { 
    getAllUsers,
    getUserDetails,
    createNewUser,
    updateUserDetails,
    updateUserAccountStatus,
    updateUserRoleAssignments, 
} from "../controllers/user.controller.js";

const router = express.Router();


router.use(authenticate, authorizeRoles("ADMIN"));

router.get("/", getAllUsers);

router.get("/:id", getUserDetails);

router.post("/", createNewUser);

router.put("/:id", updateUserDetails);

router.patch("/:id/status", updateUserAccountStatus);

router.patch("/:id/roles", updateUserRoleAssignments);

export default router;