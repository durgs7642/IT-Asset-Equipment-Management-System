
import { verifyAccessToken } from "../utils/jwt.js";

import { clearAccessCookieOptions } from "../config/cookies.js";

import { findUserWithRolesById } from "../models/userModel.js";

export const authenticate = async (req, res, next) => {
    const token = req.cookies?.access_token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login.",
        });
    }

    let payload;

    try {
        payload = verifyAccessToken(token);
    } catch (error) {
        res.clearCookie(
            "access_token",
            clearAccessCookieOptions
        );

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token.",
        });
    }

    if (
        typeof payload !== "object" ||
        payload === null ||
        typeof payload.sub !== "string"
    ) {
        res.clearCookie(
            "access_token",
            clearAccessCookieOptions
        );

        return res.status(401).json({
            success: false,
            message: "Invalid authentication token.",
        });
    }

    try {
        const user = await findUserWithRolesById(payload.sub);

        if (!user || !user.is_active) {
            res.clearCookie(
                "access_token",
                clearAccessCookieOptions
            );

            return res.status(401).json({
                success: false,
                message: "User account is unavailable.",
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};
