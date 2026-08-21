


const express = require("express");
const router = express.Router();

const {
  getSapOfflineEngineLogs,
  getLatestSapOfflineEngines,
  getSapOfflineEngineSummary,
  getTodayDistinctModelCount,
  getSapOfflineEngineByEngineNo,
  createSapOfflineEngineLog,
  updateSapApiResult,
  getCurrentStageSapStatus,
  pitchTriggerSapStatus,
} = require("../controllers/sapOfflineEngineStatusController");

/* =====================================================
   FIXED GET ROUTES
   Keep these before /:engineNo
===================================================== */

// Summary cards
router.get(
  "/summary",
  getSapOfflineEngineSummary
);

// Today's distinct model-wise OK/NOK counts
router.get(
  "/today-model-count",
  getTodayDistinctModelCount
);

// Latest one record per engine/VIN
router.get(
  "/latest",
  getLatestSapOfflineEngines
);

// Current stage SAP status
router.get(
  "/current-stage-status",
  getCurrentStageSapStatus
);

/* =====================================================
   GENERAL ROUTES
===================================================== */

// All SAP offline logs with filters and pagination
router.get(
  "/",
  getSapOfflineEngineLogs
);

// Insert new SAP offline log
router.post(
  "/",
  createSapOfflineEngineLog
);

// Pitch-triggered SAP status
router.post(
  "/pitch-trigger",
  pitchTriggerSapStatus
);

// Update SAP API result
router.patch(
  "/:sapLogId/api-result",
  updateSapApiResult
);

/* =====================================================
   DYNAMIC GET ROUTE
   Must always remain at the bottom
===================================================== */

// Full history by engine/VIN
router.get(
  "/:engineNo",
  getSapOfflineEngineByEngineNo
);

module.exports = router;