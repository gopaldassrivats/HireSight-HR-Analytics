require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../config/db");
async function createRecruiter() {
    const name = process.env.RECRUITER_NAME;
    const email = String(process.env.RECRUITER_EMAIL || "").trim().toLowerCase();
    const password = process.env.RECRUITER_PASSWORD;
    if (!name || !email || !password) {
        console.error("Set RECRUITER_NAME, RECRUITER_EMAIL and RECRUITER_PASSWORD in backend/.env first.");
        process.exitCode = 1;
        return db.end();
    }
    try {
        const hash = await bcrypt.hash(password, 12);
        db.query("INSERT INTO Recruiters (name, email, password_hash) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)", [name, email, hash], (error) => {
            if (error) { console.error("Recruiter setup failed:", error.message); process.exitCode = 1; }
            else console.log(`Recruiter account is ready for ${email}.`);
            db.end();
        });
    } catch (error) { console.error(error.message); process.exitCode = 1; db.end(); }
}
createRecruiter();
