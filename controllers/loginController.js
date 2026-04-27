const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = (req, res) => {
    const { username, password } = req.body;

    // 🔍 Debug request
    console.log("LOGIN REQUEST:", req.body);

    if (!username || !password) {
        return res.status(400).json({
            status: "ERROR",
            message: "Username and password are required"
        });
    }

    db.query(
        "SELECT * FROM users WHERE username = ?", [username],
        async(err, results) => {

            if (err) {
                console.log("DB ERROR:", err);
                return res.status(500).json({
                    status: "ERROR",
                    message: err.message
                });
            }

            if (!results || results.length === 0) {
                return res.status(401).json({
                    status: "ERROR",
                    message: "User not found"
                });
            }

            const user = results[0];

            console.log("USER FROM DB:", user);
            console.log("INPUT PASSWORD:", password);
            console.log("DB PASSWORD:", user.password);

            // 🔐 bcrypt password check
            let match = false;

            try {
                match = await bcrypt.compare(password, user.password);
            } catch (e) {
                console.log("BCRYPT ERROR:", e);
                return res.status(500).json({
                    status: "ERROR",
                    message: "Password comparison failed"
                });
            }

            console.log("PASSWORD MATCH:", match);

            if (!match) {
                return res.status(401).json({
                    status: "ERROR",
                    message: "Wrong password"
                });
            }

            // 🔑 Create JWT token
            const token = jwt.sign({
                    id: user.id,
                    username: user.username,
                    role: user.role
                },
                process.env.JWT_SECRET || "secret", {
                    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
                }
            );

            // remove password from response
            // delete user.password;
            const { password: _, ...safeUser } = user;

            return res.json({
                status: "SUCCESS",
                message: "Login successful",
                token,
                user
            });
        }
    );
};