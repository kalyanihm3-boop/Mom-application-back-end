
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


// POST API - Add New Meeting

router.post("/api/meetings/add", (req, res) => {

    const {
        name,
        date,
        time,
        organizer,
        location,
        status
    } = req.body;

    if (!name || !date || !time || !organizer || !location) {
        return res.status(400).json({
            message: "Please fill all required fields"
        });
    }

    const sql = `
        INSERT INTO meetings
        (name, date, time, organizer, location, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        date,
        time,
        organizer,
        location,
        status || "Scheduled"
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            console.log("Add Meeting Error:", err);

            return res.status(500).json({
                message: "Failed to add meeting",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Meeting added successfully",
            meetingId: result.insertId
        });

    });

});


// GET API - Get All Meetings

router.get("/api/meetings", (req, res) => {

    const sql = `
        SELECT
            id,
            name,
            DATE_FORMAT(date, '%Y-%m-%d') AS date,
            TIME_FORMAT(time, '%H:%i') AS time,
            organizer,
            location,
            status
        FROM meetings
        ORDER BY id DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log("Get Meetings Error:", err);

            return res.status(500).json({
                message: "Error fetching meetings",
                error: err.message
            });
        }

        res.status(200).json(results);

    });

});




// PUT API - Update Meeting
router.put("/api/meetings/:id", (req, res) => {

    const meetingId = req.params.id;

    const {
        name,
        date,
        time,
        organizer,
        location,
        status
    } = req.body;

    const sql = `
        UPDATE meetings
        SET name = ?,
            date = ?,
            time = ?,
            organizer = ?,
            location = ?,
            status = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            name,
            date,
            time,
            organizer,
            location,
            status,
            meetingId
        ],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: "Unable to update meeting",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Meeting not found"
                });
            }

            res.status(200).json({
                message: "Meeting updated successfully"
            });

        }
    );

});


// DELETE API - Delete Meeting
router.delete("/api/meetings/:id", (req, res) => {

    const meetingId = req.params.id;

    const sql = "DELETE FROM meetings WHERE id = ?";

    db.query(sql, [meetingId], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Unable to delete meeting",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Meeting not found"
            });
        }

        res.status(200).json({
            message: "Meeting deleted successfully"
        });

    });

});



module.exports = router;
