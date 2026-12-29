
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


// POST API - Add New Member

router.post("/api/members/add", (req, res) => {

    const {
        name,
        email,
        department,
        role,
        status
    } = req.body;

    if (!name || !email || !department || !role) {
        return res.status(400).json({
            message: "Please fill all required fields"
        });
    }

    const sql = `
        INSERT INTO members
        (name, email, department, role, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        email,
        department,
        role,
        status || "Active"
    ];

    db.query(sql, values, (err, result) => {

        if (err) {

            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        res.status(201).json({
            message: "Member added successfully",
            member: {
                id: result.insertId,
                name,
                email,
                department,
                role,
                status: status || "Active"
            }
        });

    });

});


// GET API - Get All Members

router.get("/api/members", (req, res) => {

    const sql = `
        SELECT id, name, email, department, role, status, created_at
        FROM members
        ORDER BY id DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Unable to fetch members",
                error: err.message
            });
        }

        res.status(200).json(results);

    });

});




// DELETE API - Delete Member
router.delete("/api/members/:id", (req, res) => {

    const memberId = req.params.id;

    const sql = "DELETE FROM members WHERE id = ?";

    db.query(sql, [memberId], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Unable to delete member",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Member not found"
            });
        }

        res.status(200).json({
            message: "Member deleted successfully"
        });

    });

});


// PUT API - Update Member
router.put("/api/members/:id", (req, res) => {

    const memberId = req.params.id;

    const { name, email, department, role, status } = req.body;

    const sql = `
        UPDATE members
        SET name = ?,
            email = ?,
            department = ?,
            role = ?,
            status = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, email, department, role, status, memberId],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    message: "Unable to update member",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Member not found"
                });
            }

            res.status(200).json({
                message: "Member updated successfully"
            });

        }
    );

});

module.exports = router;
