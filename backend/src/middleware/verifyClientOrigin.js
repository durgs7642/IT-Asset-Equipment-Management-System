export const verifyClientOrigin = (req, res, next) => {
    const origin = req.get("Origin");
    const allowedOrigin = process.env.CLIENT_URL;

    
    if (!origin) {
        return next();
    }

    if (origin !== allowedOrigin) {
        return res.status(403).json({
            success: false,
            message: "Request origin is not allowed.",
        });
    }

    next();
  };