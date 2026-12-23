
const mysql = require("mysql2");
require("dotenv").config();

// Create MySQL database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "hr_analytics",

    // MySQL 8 authentication support
    ssl: false,
    enableKeepAlive: true,
    allowPublicKeyRetrieval: true
});

// Connect to MySQL
db.connect((error) => {
    if (error) {
        console.error("MySQL connection failed:", error.message);
        return;
    }

    console.log("MySQL Database Connected Successfully!");
});

// Export connection for other modules
module.exports = db;
