
const express = require("express");
const router = express.Router();

const jobController = require("../controllers/jobController");

// Get all job openings
router.get("/", jobController.getJobs);

// Add a new job opening
router.post("/", jobController.addJob);

// Update job opening
router.put("/:id", jobController.updateJob);

// Delete job opening
router.delete("/:id", jobController.deleteJob);

module.exports = router;
