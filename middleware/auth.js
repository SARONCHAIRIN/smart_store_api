const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {

    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({
            status: "ERROR",
            message: "No token provided"
        });
    }

    // safer check
    const parts = authHeader.split(" ");

    if (parts.length !== 2) {
        return res.status(401).json({
            status: "ERROR",
            message: "Invalid token format"
        });
    }

    const token = parts[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded; // { id, username, role }

        next();

    } catch (err) {
        return res.status(401).json({
            status: "ERROR",
            message: "Invalid or expired token"
        });
    }
};

module.exports = verifyToken;