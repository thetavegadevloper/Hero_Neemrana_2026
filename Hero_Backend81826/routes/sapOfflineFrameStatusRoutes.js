const express = require("express");
const router = express.Router();

const {
  getSapOfflineVinLogs,
  getLatestSapOfflineVins,
  getSapOfflineVinSummary,
  getSapOfflineVinByVinNo,
  createSapOfflineVinLog,
  updateSapApiResult,
  getCurrentStageSapStatus,
  pitchTriggerSapStatus,
  getTodayDistinctModelCount,
} = require("../controllers/sapOfflineFrameStatusController");

/* =====================================================
   FRAME / VIN SAP OFFLINE ROUTES
===================================================== */

// Get all Frame SAP offline VIN logs
// GET /api/sap-offline-vins
router.get("/", getSapOfflineVinLogs);

// Get latest SAP record for every distinct VIN
// GET /api/sap-offline-vins/latest
router.get("/latest", getLatestSapOfflineVins);

// Get Frame SAP summary
// GET /api/sap-offline-vins/summary
router.get("/summary", getSapOfflineVinSummary);

// Get today's distinct model-wise OK / NOK count
// GET /api/sap-offline-vins/today-model-count
router.get(
  "/today-model-count",
  getTodayDistinctModelCount,
);

// Get current VIN SAP status at stage 2230
// GET /api/sap-offline-vins/current-stage-status
// GET /api/sap-offline-vins/current-stage-status?stageCode=2230
router.get(
  "/current-stage-status",
  getCurrentStageSapStatus,
);

// Trigger SAP status check using pitch
// POST /api/sap-offline-vins/pitch-trigger
router.post(
  "/pitch-trigger",
  pitchTriggerSapStatus,
);

// Create Frame SAP offline VIN log
// POST /api/sap-offline-vins
router.post("/", createSapOfflineVinLog);

// Update SAP API result
// PATCH /api/sap-offline-vins/:sapLogId/api-result
router.patch(
  "/:sapLogId/api-result",
  updateSapApiResult,
);

// Get complete SAP history of one VIN
// Keep this route at the bottom because it contains a dynamic parameter.
// GET /api/sap-offline-vins/:vinNo
router.get("/:vinNo", getSapOfflineVinByVinNo);

module.exports = router;