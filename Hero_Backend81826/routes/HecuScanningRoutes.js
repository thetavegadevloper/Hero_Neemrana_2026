const express = require("express");
const router = express.Router();

const HecuScanningController = require("../controllers/HecuScanningController");

// Identify model from VIN using vin_identifier_master
router.post("/identify-vin", HecuScanningController.identifyVinModel);

// Validate HECU barcode:
// - Non-R4AC: direct OK
// - R4AC: DB + torque + FramePrePitch / FramePITCH logic
router.post("/validate", HecuScanningController.validateHecu);

// Get latest MQTT signals:
// FramePrePitch, FramePITCH, ST2011_Torque, StageBypass
router.get("/signals", HecuScanningController.getSignals);

module.exports = router;