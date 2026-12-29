
const express = require("express");
const router = express.Router();
const mysql = require("mysql2");
require("dotenv").config();

// Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error("Database Connection Error:", err);
        return;
    }
    console.log("Security Database Connected");
});


// GET API - Fetch Security Settings
router.get("/api/security/:userId", (req, res) => {

    const userId = req.params.userId;

    const sql = `
        SELECT two_factor, login_alert
        FROM setting_security
        WHERE user_id = ?
    `;

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.error("GET Security Error:", err);

            return res.status(500).json({
                message: err.message
            });
        }

        if (results.length === 0) {
            return res.json({
                twoFactor: true,
                loginAlert: true
            });
        }

        res.json({
            twoFactor: Boolean(results[0].two_factor),
            loginAlert: Boolean(results[0].login_alert)
        });

    });
});

// PUT API - Update Security Settings
router.put("/api/security/:userId", (req, res) => {

    const userId = req.params.userId;

    const {
        currentPassword,
        newPassword,
        confirmPassword,
        twoFactor,
        loginAlert
    } = req.body;


    // Validate Password
    if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
            message: "Please fill all password fields"
        });
    }

    if (newPassword !== confirmPassword) {
        return res.status(400).json({
            message: "Passwords do not match"
        });
    }

    if (newPassword.length < 8) {
        return res.status(400).json({
            message: "Password must contain at least 8 characters"
        });
    }


    // Check Current Password
    const checkSql = "SELECT password FROM users WHERE id = ?";

    db.query(checkSql, [userId], (err, results) => {

        if (err) {
            console.log("Password Check Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (currentPassword !== results[0].password) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }


        // Update Password
        const updatePasswordSql =
            "UPDATE users SET password = ? WHERE id = ?";

        db.query(
            updatePasswordSql,
            [newPassword, userId],
            (err) => {

                if (err) {
                    console.log("Password Update Error:", err);
                    return res.status(500).json({
                        message: "Password update failed"
                    });
                }


                // Save Security Preferences
                const settingsSql = `
                    INSERT INTO setting_security
                    (user_id, two_factor, login_alert)
                    VALUES (?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                    two_factor = VALUES(two_factor),
                    login_alert = VALUES(login_alert)
                `;

                db.query(
                    settingsSql,
                    [
                        userId,
                        twoFactor === undefined ? true : Boolean(twoFactor),
                        loginAlert === undefined ? true : Boolean(loginAlert)
                    ],
                    (err) => {

                        if (err) {
                            console.log("Settings Save Error:", err);
                            return res.status(500).json({
                                message: "Security settings save failed"
                            });
                        }

                        res.json({
                            message: "Password and security settings updated successfully"
                        });

                    }
                );

            }
        );

    });

});

module.exports = router;
