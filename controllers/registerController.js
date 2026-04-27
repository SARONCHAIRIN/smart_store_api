const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.register = async(req, res) => {
    const { username, password, email, full_name, phone, address } = req.body;

    if (!username || !password || !email || !full_name) {
        return res.status(400).json({
            status: "ERROR",
            message: "Missing required fields"
        });
    }

    try {
        // check existing user
        db.query(
            "SELECT * FROM users WHERE username = ? OR email = ?", [username, email],
            async(err, results) => {
                if (results.length > 0) {
                    return res.status(400).json({
                        status: "ERROR",
                        message: "User already exists"
                    });
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                const sql = `
          INSERT INTO users (username, password, email, full_name, phone, address)
          VALUES (?, ?, ?, ?, ?, ?)
        `;

                db.query(
                    sql, [username, hashedPassword, email, full_name, phone, address],
                    (err, result) => {

                        if (err) {
                            console.log("DB ERROR:", err);

                            return res.status(500).json({
                                status: "ERROR",
                                message: err.message
                            });
                        }

                        return res.status(200).json({
                            status: "SUCCESS",
                            message: "Register successful",
                            id: result.insertId
                        });
                    }
                );
            }
        );

    } catch (error) {
        res.status(500).json({
            status: "ERROR",
            message: error.message
        });
    }
};