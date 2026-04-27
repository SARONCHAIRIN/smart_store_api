const express = require('express');
const router = express.Router();
const db = require('../config/db');



const { login } = require('../controllers/loginController');

router.post('/', login);

// router.post('/', (req, res) => {
//     const { username, password } = req.body;

//     db.query(
//         'SELECT * FROM users WHERE username=? AND password=?', [username, password],
//         (err, result) => {
//             if (err) return res.status(500).json({
//                  status: "ERROR",
//                  message: err.message
//             });


//             if (result.length > 0) {
//                 res.json({ status: 'SUCCESS', 
//                     user: result[0]
//                  });
//             } else {
//                 res.json({ 
//                     status: 'FAIL',
//                     message: "Invalid login"
//                 });
//             }
//         }
//     );
// });

module.exports = router;