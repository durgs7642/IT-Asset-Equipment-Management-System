export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        console.log("Authenticated User:", req.user);
        console.log("User Roles:", req.user?.roles);
        console.log("Allowed Roles:", allowedRoles);
        
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        const hasPermission = req.user.roles.some((role) =>
            allowedRoles.includes(role)
        );

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource.",
            });
        }

        next();
    };
};