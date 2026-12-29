
const express = require("express");
const router = express.Router();

const mysql = require("mysql2");
require("dotenv").config();

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});


// GET API - Fetch Profile
router.get("/api/profile", (req, res) => {

    const sql = "SELECT * FROM setting_profile ORDER BY id ASC LIMIT 1";

    db.query(sql, (err, result) => {
        if (err) {
            console.error("GET Profile Error:", err);
            return res.status(500).json({ message: "Database error" });
        }

      

        res.json(result[0]);
    });
});


// POST API - Save / Update Profile
router.post("/api/profile", (req, res) => {

    const { name, email, phone, role, department } = req.body;

    const sql = `
        INSERT INTO setting_profile
        (full_name, email, phone_number, role, department)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        email = VALUES(email),
        phone_number = VALUES(phone_number),
        role = VALUES(role),
        department = VALUES(department)
    `;

    // Update the first profile if it exists
    const checkSql = "SELECT id FROM setting_profile ORDER BY id ASC LIMIT 1";

    db.query(checkSql, (err, result) => {
        if (err) {
            console.error("Profile Check Error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        if (result.length > 0) {
            const updateSql = `
                UPDATE setting_profile
                SET full_name = ?, email = ?, phone_number = ?,
                    role = ?, department = ?
                WHERE id = ?
            `;

            db.query(updateSql,
                [name, email, phone, role, department, result[0].id],
                (err, updateResult) => {
                    if (err) {
                        console.error("Update Profile Error:", err);
                        return res.status(500).json({ message: "Update failed" });
                    }

                    res.json({ message: "Profile updated successfully!" });
                }
            );

        } else {
            db.query(sql, [name, email, phone, role, department], (err, insertResult) => {
                if (err) {
                    console.error("Insert Profile Error:", err);
                    return res.status(500).json({ message: "Insert failed" });
                }

                res.json({ message: "Profile saved successfully!" });
            });
        }
    });
});



module.exports = router;
