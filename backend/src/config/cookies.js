const isProduction = process.env.NODE_ENV === "production";

const baseCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
};

export const accessCookieOptions = {
    ...baseCookieOptions,
    maxAge: 30 * 60 * 1000, 
};

export const clearAccessCookieOptions = {
    ...baseCookieOptions,
};