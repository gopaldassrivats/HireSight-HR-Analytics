const express = require("express");
const router = express.Router();

const candidateController = require("../controllers/candidateController");

// Get all candidates
router.get("/", candidateController.getCandidates);

// Add a new candidate
router.post("/", candidateController.addCandidate);

// Update candidate details
router.put("/:id", candidateController.updateCandidate);

// Delete a candidate
router.delete("/:id", candidateController.deleteCandidate);

module.exports = router;