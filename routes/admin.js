const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const role = require('../middleware/role');

// ADMIN ONLY
router.get('/dashboard', verifyToken, role(['admin']), (req, res) => {
    res.json({
        message: "Admin dashboard"
    });
});

module.exports = router;