const db = require("../config/db");
exports.getNotifications = (req, res) => {
    db.query("SELECT notification_id, title, message, type, related_id, is_read, created_at FROM Notifications ORDER BY created_at DESC LIMIT 50", (error, rows) => {
        if (error) return res.status(500).json({ message: error.message });
        res.json(rows);
    });
};
exports.markRead = (req, res) => {
    db.query("UPDATE Notifications SET is_read = 1 WHERE notification_id = ?", [req.params.id], (error, result) => {
        if (error) return res.status(500).json({ message: error.message });
        if (!result.affectedRows) return res.status(404).json({ message: "Notification not found." });
        res.json({ message: "Notification marked as read." });
    });
};
exports.markAllRead = (req, res) => {
    db.query("UPDATE Notifications SET is_read = 1 WHERE is_read = 0", (error) => {
        if (error) return res.status(500).json({ message: error.message });
        res.json({ message: "All notifications marked as read." });
    });
};
