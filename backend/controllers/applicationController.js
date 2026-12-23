
const db = require("../config/db");

// Get all applications with candidate and job details
exports.getApplications = (req, res) => {
    const sql = `
        SELECT
            a.application_id,
            a.candidate_id,
            a.job_id,
            a.application_date,
            a.status,
            CONCAT(c.first_name, ' ', c.last_name) AS candidate_name,
            c.email AS candidate_email,
            j.job_title,
            j.department
        FROM Applications a
        LEFT JOIN Candidates c
            ON a.candidate_id = c.candidate_id
        LEFT JOIN Job_Openings j
            ON a.job_id = j.job_id
        ORDER BY a.application_id DESC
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



// Add a new application
exports.addApplication = (req, res) => {
    const data = req.body;

    if (!data.candidate_id || !data.job_id) {
        return res.status(400).json({
            message: "Choose candidate and job"
        });
    }

    const sql = `
        INSERT INTO Applications
        (candidate_id, job_id, application_date, status)
        VALUES (?, ?, ?, ?)
    `;

    const values = [
        data.candidate_id,
        data.job_id,
        data.application_date || new Date().toISOString().slice(0, 10),
        data.status || "Applied"
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        const notificationSql = `
            INSERT INTO Notifications (title, message, type, related_id)
            SELECT 'New application received',
                   CONCAT(c.first_name, ' ', c.last_name, ' applied for ', j.job_title, '.'),
                   'application', ?
            FROM Applications a
            JOIN Candidates c ON a.candidate_id = c.candidate_id
            JOIN Job_Openings j ON a.job_id = j.job_id
            WHERE a.application_id = ?
        `;
        db.query(notificationSql, [result.insertId, result.insertId], (notificationError) => {
            if (notificationError) console.error("Notification could not be created:", notificationError.message);
            res.status(201).json({ message: "Application created", id: result.insertId });
        });
    });
};


// Update application status
exports.updateApplication = (req, res) => {
    const allowedStatuses = [
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected"
    ];

    const status = req.body.status;

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid status"
        });
    }

    const sql = `
        UPDATE Applications
        SET status = ?
        WHERE application_id = ?
    `;

    db.query(sql, [status, req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const notificationSql = `
            INSERT INTO Notifications (title, message, type, related_id)
            SELECT 'Application status updated',
                   CONCAT('Application for ', c.first_name, ' ', c.last_name, ' is now ', ?, '.'),
                   'status', a.application_id
            FROM Applications a
            LEFT JOIN Candidates c ON a.candidate_id = c.candidate_id
            WHERE a.application_id = ?
        `;
        db.query(notificationSql, [status, req.params.id], (notificationError) => {
            if (notificationError) console.error("Notification could not be created:", notificationError.message);
            res.json({ message: "Status updated" });
        });
    });
};


// Delete an application
exports.deleteApplication = (req, res) => {
    const sql = `
        DELETE FROM Applications
        WHERE application_id = ?
    `;

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: err.message
            });
        }

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.json({
            message: "Application deleted"
        });
    });
};
