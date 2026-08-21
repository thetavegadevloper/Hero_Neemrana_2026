const express = require("express");
const router = express.Router();

const stiffnessTestingController = require("../controllers/stiffnessTestingController");

/* =========================================================
   STIFFNESS TESTING REPORT ROUTES
========================================================= */

// Report with filters
router.get("/report", stiffnessTestingController.getStiffnessTestingReport);

// Create log
router.post("/", stiffnessTestingController.createStiffnessTestingLog);

// Get by ID
router.get("/:id", stiffnessTestingController.getStiffnessTestingById);

// Delete
router.delete("/:id", stiffnessTestingController.deleteStiffnessTestingLog);

module.exports = router;