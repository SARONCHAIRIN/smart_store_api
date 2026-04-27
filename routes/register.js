const express = require('express');
const router = express.Router();
const db = require('../config/db');

const { register } = require('../controllers/registerController');

router.post('/', register);

// router.post('/', (req, res) => {
//     const { full_name, username, email, phone, address, password } = req.body;

//     if (!full_name || !username || !email || !password) {
//         return res.status(400).json({
//             status: "FAIL",
//             message: "Missing data"
//         });
//     }

//     db.query(
//         `INSERT INTO users (full_name, username, email, phone, address, password)
//          VALUES (?, ?, ?, ?, ?, ?)`, [full_name, username, email, phone, address, password],
//         (err, result) => {
//             if(err) {
//             console.log("SQL ERROR:", err); //  IMPORTANT
//             return res.status(500).json(err);
//             }
//             res.json({
//                 status: 'SUCCESS',
//                 id: result.insertId
//             });
//         }
//     );
// });

module.exports = router;