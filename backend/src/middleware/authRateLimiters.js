import { rateLimit } from "express-rate-limit";

const windowMs = 15 * 60 * 1000;

export const loginLimiter = rateLimit({
    windowMs,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many sign-in attempts. Try again in 15 minutes.",
    },
});

export const registrationLimiter = rateLimit({
    windowMs,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many registration attempts. Try again in 15 minutes.",
    },
});
