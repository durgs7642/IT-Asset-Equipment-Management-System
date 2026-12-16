import jwt from "jsonwebtoken";

const JWT_ISSUER = "it-asset-management-api";
const JWT_AUDIENCE = "it-asset-management-web";

const getSecret = () => {
    const secret = process.env.JWT_SECRET;

    if (!secret || Buffer.byteLength(secret) < 32) {
        throw new Error("JWT_SECRET must be configured with at least 32 bytes.");
    }

    return secret;
};

export const signAccessToken = (userId) => {
    return jwt.sign(
        { sub: userId },
        getSecret(),
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "30m",
            issuer: JWT_ISSUER,
            audience: JWT_AUDIENCE,
        }
    );
};

export const verifyAccessToken = (token) => {
    return jwt.verify(token, getSecret(), {
        algorithms: ["HS256"],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
    });
};