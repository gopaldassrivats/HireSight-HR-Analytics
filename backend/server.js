const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./config/db");
const authMiddleware = require("./middleware/authMiddleware");
const authRoutes = require("./routes/authRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Add it to backend/.env before starting the server.");
    process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());
app.get("/", (req, res) => res.json({ message: "HireSight HR Analytics API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/candidates", authMiddleware, candidateRoutes);
app.use("/api/jobs", authMiddleware, jobRoutes);
app.use("/api/applications", authMiddleware, applicationRoutes);
app.use("/api/notifications", authMiddleware, notificationRoutes);
app.use((req, res) => res.status(404).json({ message: "API endpoint not found" }));
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`HireSight API running on port ${PORT}`));
