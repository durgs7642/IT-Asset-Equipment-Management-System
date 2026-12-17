import express from "express";

import {
    login,
    logout,
    getMe,
    register,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/authenticate.js";
import { loginLimiter, registrationLimiter } from "../middleware/authRateLimiters.js";

import { verifyClientOrigin } from "../middleware/verifyClientOrigin.js";


const router = express.Router();

router.post(
    "/register",
    verifyClientOrigin,
    registrationLimiter,
    register
);


router.post(
    "/login",
    verifyClientOrigin,
    loginLimiter,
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