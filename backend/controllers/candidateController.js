
const db = require("../config/db");

// Get all candidates
exports.getCandidates = (_req, res) => {
    const sql = `
        SELECT *
        FROM Candidates
        ORDER BY candidate_id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.json(results);
    });
};


// Add a new candidate
exports.addCandidate = (req, res) => {
    const data = req.body;

    if (!data.first_name || !data.last_name || !data.email) {
        return res.status(400).json({
            message: "First name, last name and email are required."
        });
    }

    const sql = `
        INSERT INTO Candidates
        (first_name, last_name, email, phone, skills, experience_years)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
        data.first_name,
        data.last_name,
        data.email,
        data.phone || null,
        data.skills || null,
        Number(data.experience_years || 0)
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            const statusCode = err.code === "ER_DUP_ENTRY" ? 409 : 500;

            return res.status(statusCode).json({
                message: err.code === "ER_DUP_ENTRY"
                    ? "Email already exists."
                    : err.message
            });
        }

        res.status(201).json({
            message: "Candidate created",
            id: result.insertId
        });
    });
};


// Update candidate details
exports.updateCandidate = (req, res) => {
    const data = req.body;

    const sql = `
        UPDATE Candidates
        SET
            first_name = ?,
            last_name = ?,
            email = ?,
            phone = ?,
            skills = ?,
            experience_years = ?
        WHERE candidate_id = ?
    `;

    const values = [
        data.first_name,
        data.last_name,
        data.email,
        data.phone || null,
        data.skills || null,
        Number(data.experience_years || 0),
        req.params.id
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            const statusCode = err.code === "ER_DUP_ENTRY" ? 409 : 500;

            return res.status(statusCode).json({
                message: err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate updated"
        });
    });
};


// Delete candidate
exports.deleteCandidate = (req, res) => {
    const sql = `
        DELETE FROM Candidates
        WHERE candidate_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            const statusCode = err.errno === 1451 ? 409 : 500;

            return res.status(statusCode).json({
                message: err.errno === 1451
                    ? "Candidate has applications. Delete or reassign them first."
                    : err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        res.json({
            message: "Candidate deleted"
        });
    });
};
