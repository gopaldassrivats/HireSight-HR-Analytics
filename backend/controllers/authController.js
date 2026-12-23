const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
exports.login = (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
    db.query("SELECT recruiter_id, name, email, password_hash FROM Recruiters WHERE email = ? LIMIT 1", [email], async (error, rows) => {
        if (error) return res.status(500).json({ message: "Unable to sign in." });
        if (!rows.length) return res.status(401).json({ message: "Invalid email or password." });
        try {
            const recruiter = rows[0];
            if (!await bcrypt.compare(password, recruiter.password_hash)) return res.status(401).json({ message: "Invalid email or password." });
            const token = jwt.sign({ recruiter_id: recruiter.recruiter_id, email: recruiter.email, name: recruiter.name }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "8h" });
            return res.json({ token, recruiter: { recruiter_id: recruiter.recruiter_id, name: recruiter.name, email: recruiter.email } });
        } catch (compareError) { return res.status(500).json({ message: "Unable to sign in." }); }
    });
};
exports.me = (req, res) => res.json({ recruiter: req.recruiter });
