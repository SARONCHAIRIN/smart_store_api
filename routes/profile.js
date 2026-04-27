const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');


console.log("PROFILE FILE LOADED");
// Protected route
router.get('/profile', verifyToken, (req, res) => {
    res.json({
        status: "SUCCESS",
        message: "Protected data",
        user: req.user
    });
});

module.exports = router;