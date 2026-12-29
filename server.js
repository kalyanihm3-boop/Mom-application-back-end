
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect Database
db.connect((err) => {
    if (err) {
        console.log("MySQL Connection Failed:", err.message);
    } else {
        console.log("MySQL Connected Successfully");
    }
});

// Import Routes
const membersRoutes = require("./routes/Members");
const meetingsRoutes = require("./routes/Meetings");
const SettingsRoutes = require("./routes/Settings");
const GeneralRoutes = require("./routes/General");
const NotificationRoutes = require("./routes/Notification");
const SecurityRoutes = require("./routes/Security");


// Home Route
app.get("/", (req, res) => {
    res.send("MOM Application Backend is Running Successfully!");
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        message: "Node.js Backend Connected Successfully!",
        status: "Success"
    });
});

// Register APIs
app.use("/", membersRoutes);
app.use("/", meetingsRoutes);
app.use("/", SettingsRoutes);
app.use("/", GeneralRoutes);
app.use("/", NotificationRoutes);
app.use("/",SecurityRoutes);

// Server Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
