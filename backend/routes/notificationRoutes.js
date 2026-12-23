const express = require("express");
const router = express.Router();
const controller = require("../controllers/notificationController");
router.get("/", controller.getNotifications);
router.patch("/read-all", controller.markAllRead);
router.patch("/:id/read", controller.markRead);
module.exports = router;
