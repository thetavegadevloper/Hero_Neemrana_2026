const express = require("express");
const router = express.Router();
const controller = require("../controllers/enginescancontroller");

/* ===============================
   ENGINE SCAN ROUTES
================================ */

// Get all records
router.get("/", controller.getAllEngineScans);

// Get by eng_id
router.get("/id/:eng_id", controller.getEngineScanById);

// Get by engine_no
router.get("/engine/:engine_no", controller.getEngineScanByEngineNo);

// Create new record
router.post("/", controller.createEngineScan);

module.exports = router;