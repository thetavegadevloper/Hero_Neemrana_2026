// routes/harnessScanRoutes.js
const express = require("express");
const router = express.Router();

const harnessScanController = require("../controllers/harnessScanController");

router.post("/validate-vin", harnessScanController.validateVin);
router.post("/requirements", harnessScanController.getHarnessRequirements);
router.post("/validate-harness", harnessScanController.validateHarnessPart);

module.exports = router;

