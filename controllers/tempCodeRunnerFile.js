const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

console.log("TOKEN:", token);
exports.login = (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username = ?", [username],
        async(err, results) => {

            if (err) {
                return res.status(500).json({
                    status: "ERROR",
                    message: err.message
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    status: "ERROR",
                    message: "User not found"
                });
            }

            const user = results[0];

            const match = await bcrypt.compare(password, user.password);

            if (!match) {
                return res.status(401).json({
                    status: "ERROR",
                    message: "Wrong password"
                });
            }

            const token = jwt.sign(

                {

                    id: user.id,

                    username: user.username

                },

                process.env.JWT_SECRET,

                {

                    expiresIn: process.env.JWT_EXPIRES_IN

                }
            );

            console.log("TOKEN:", token);

            delete user.password;

            res.json({
                status: "SUCCESS",
                message: "Login successful",
                token,
                user
            });
        }
    );
};