
const db = require("../config/db");

// Get all job openings
exports.getJobs = (_req, res) => {
    const sql = `
        SELECT *
        FROM Job_Openings
        ORDER BY job_id DESC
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


// Add a new job opening
exports.addJob = (req, res) => {
    const data = req.body;

    if (!data.job_title) {
        return res.status(400).json({
            message: "Job title is required"
        });
    }

    const sql = `
        INSERT INTO Job_Openings
        (job_title, department, salary, location)
        VALUES (?, ?, ?, ?)
    `;

    const values = [
        data.job_title,
        data.department || null,
        data.salary === "" ? null : Number(data.salary),
        data.location || null
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        res.status(201).json({
            message: "Job created",
            id: result.insertId
        });
    });
};


// Update job opening
exports.updateJob = (req, res) => {
    const data = req.body;

    const sql = `
        UPDATE Job_Openings
        SET
            job_title = ?,
            department = ?,
            salary = ?,
            location = ?
        WHERE job_id = ?
    `;

    const values = [
        data.job_title,
        data.department || null,
        data.salary === "" ? null : Number(data.salary),
        data.location || null,
        req.params.id
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.json({
            message: "Job updated"
        });
    });
};


// Delete job opening
exports.deleteJob = (req, res) => {
    const sql = `
        DELETE FROM Job_Openings
        WHERE job_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            const statusCode = err.errno === 1451 ? 409 : 500;

            return res.status(statusCode).json({
                message: err.errno === 1451
                    ? "Job has applications. Delete or reassign them first."
                    : err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.json({
            message: "Job deleted"
        });
    });
};
