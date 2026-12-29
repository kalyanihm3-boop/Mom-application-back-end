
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

// GET API - Fetch Notification Settings
router.get("/api/notifications", (req, res) => {

    const sql = "SELECT * FROM setting_notifications ORDER BY id ASC LIMIT 1";

    db.query(sql, (err, result) => {

        if (err) {
            console.error("GET Notifications Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Notification settings not found"
            });
        }

        const data = result[0];

        res.json({
            emailnotification: Boolean(data.email_notifications),
            meetingReminder: Boolean(data.meeting_reminders),
            meetingUpdates: Boolean(data.meeting_updates),
            actionItemsnotification: Boolean(data.action_item_notifications),
            weeklyReport: Boolean(data.weekly_reports),
            pushnotification: Boolean(data.push_notifications)
        });
    });
});


// POST API - Save / Update Notification Settings
router.post("/api/notifications", (req, res) => {

    const {
        email,
        meetingReminder,
        meetingUpdates,
        actionItems,
        weeklyReport,
        push
    } = req.body;

    const values = [
        email ? 1 : 0,
        meetingReminder ? 1 : 0,
        meetingUpdates ? 1 : 0,
        actionItems ? 1 : 0,
        weeklyReport ? 1 : 0,
        push ? 1 : 0
    ];

    const checkSql =
        "SELECT id FROM setting_notifications ORDER BY id ASC LIMIT 1";

    db.query(checkSql, (err, result) => {

        if (err) {
            console.error("Check Notifications Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length > 0) {

            // UPDATE existing settings
            const updateSql = `
                UPDATE setting_notifications
                SET
                    email_notifications = ?,
                    meeting_reminders = ?,
                    meeting_updates = ?,
                    action_item_notifications = ?,
                    weekly_reports = ?,
                    push_notifications = ?
                WHERE id = ?
            `;

            db.query(
                updateSql,
                [...values, result[0].id],
                (err, updateResult) => {

                    if (err) {
                        console.error("Update Notifications Error:", err);
                        return res.status(500).json({
                            message: "Update failed"
                        });
                    }

                    res.json({
                        message: "Notification settings updated successfully!"
                    });
                }
            );

        } else {

            // INSERT new settings
            const insertSql = `
                INSERT INTO setting_notifications
                (
                    email_notifications,
                    meeting_reminders,
                    meeting_updates,
                    action_item_notifications,
                    weekly_reports,
                    push_notifications
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.query(insertSql, values, (err, insertResult) => {

                if (err) {
                    console.error("Insert Notifications Error:", err);
                    return res.status(500).json({
                        message: "Insert failed"
                    });
                }

                res.json({
                    message: "Notification settings saved successfully!"
                });
            });
        }
    });
});

module.exports = router;
