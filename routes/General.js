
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


// GET API - Fetch General Settings
router.get("/api/general", (req, res) => {

    const sql = "SELECT * FROM setting_general LIMIT 1";

    db.query(sql, (err, result) => {

        if (err) {
            console.error("GET General Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "General settings not found"
            });
        }

        const data = result[0];

        res.json({
            appName: data["Application name"],
            language: data["language"],
            timezone: data["time zone"],
            dateFormat: data["Date format"],
            theme: data["Theme"],
            createdAt: data["Create_at"]
        });
    });
});


// POST API - Save / Update General Settings
router.post("/api/general", (req, res) => {

    const {
        appName,
        language,
        timezone,
        dateFormat,
        theme
    } = req.body;

    const checkSql = "SELECT * FROM setting_general LIMIT 1";

    db.query(checkSql, (err, result) => {

        if (err) {
            console.error("Check General Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        const currentDate = new Date().toISOString();

        if (result.length > 0) {

            const updateSql = `
                UPDATE setting_general
                SET
                    \`Application name\` = ?,
                    \`language\` = ?,
                    \`time zone\` = ?,
                    \`Date format\` = ?,
                    \`Theme\` = ?,
                    \`Create_at\` = ?
                LIMIT 1
            `;

            db.query(
                updateSql,
                [appName, language, timezone, dateFormat, theme, currentDate],
                (err, updateResult) => {

                    if (err) {
                        console.error("Update General Error:", err);
                        return res.status(500).json({
                            message: "Update failed"
                        });
                    }

                    res.json({
                        message: "General settings updated successfully!"
                    });
                }
            );

        } else {

            const insertSql = `
                INSERT INTO setting_general
                (
                    \`Application name\`,
                    \`language\`,
                    \`time zone\`,
                    \`Date format\`,
                    \`Theme\`,
                    \`Create_at\`
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.query(
                insertSql,
                [appName, language, timezone, dateFormat, theme, currentDate],
                (err, insertResult) => {

                    if (err) {
                        console.error("Insert General Error:", err);
                        return res.status(500).json({
                            message: "Insert failed"
                        });
                    }

                    res.json({
                        message: "General settings saved successfully!"
                    });
                }
            );
        }
    });
});

module.exports = router;
