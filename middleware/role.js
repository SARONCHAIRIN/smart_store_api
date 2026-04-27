module.exports = function(roles = []) {
    // allow single role or array
     if (typeof roles === "string") {

        roles = [roles];

    }

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                status: "ERROR",
                message: "Unauthorized"
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                status: "ERROR",
                message: "Access denied (role not allowed)"
            });
        }

        next();
    };
};