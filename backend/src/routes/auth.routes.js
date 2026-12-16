import express from "express";

import {
    login,
    logout,
    getMe,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/authenticate.js";

import { verifyClientOrigin } from "../middleware/verifyClientOrigin.js";


const router = express.Router();


router.post(
    "/login",
    verifyClientOrigin,
    login
);



router.get(
    "/me",
    authenticate,
    getMe
);



router.post(
    "/logout",
    verifyClientOrigin,
    logout
);


export default router;