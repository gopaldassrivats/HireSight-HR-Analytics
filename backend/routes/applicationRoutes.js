const express = require("express");
const router = express.Router();

const applicationController = require("../controllers/applicationController");

// Get all applications
router.get("/", applicationController.getApplications);

// Add a new application
router.post("/", applicationController.addApplication);

// Update application status
router.put("/:id", applicationController.updateApplication);

// Delete an application
router.delete("/:id", applicationController.deleteApplication);

module.exports = router;