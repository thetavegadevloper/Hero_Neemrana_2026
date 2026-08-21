
//   const express = require("express");

// const {
//   getAllStageResults,
//   getStageResultByStageNo,
//   reloadStageIndexMqttSubscriptions,
// } = require("../controllers/stageIndexStatusController");

// const router = express.Router();

// /* =====================================================
//    STAGE RESULT INDEX ROUTES
// ===================================================== */

// // Get result status for every stage
// // GET /api/stage-index-status
// router.get("/", getAllStageResults);

// // Get result status for one stage
// // GET /api/stage-index-status/41
// router.get("/:stageNo", getStageResultByStageNo);

// // Reload PITCH, FramePITCH and result-topic subscriptions
// // POST /api/stage-index-status/reload-mqtt
// router.post(
//   "/reload-mqtt",
//   reloadStageIndexMqttSubscriptions
// );

// module.exports = router;

const express = require("express");

const {
  getAllStageResults,
  getStageResultByStageNo,
  getCurrentStageStatus,
  getCurrentStageStatusesByLine,
  reloadStageIndexMqttSubscriptions,
} = require("../controllers/stageIndexStatusController");

const router = express.Router();

/* =====================================================
   STAGE RESULT INDEX ROUTES
===================================================== */

// Get result status for every stage
// GET /api/stage-index-status
router.get("/", getAllStageResults);

// Reload MQTT subscriptions
// Keep this route before /:stageNo
// POST /api/stage-index-status/reload-mqtt
router.post(
  "/reload-mqtt",
  reloadStageIndexMqttSubscriptions
);

router.get(
  "/line/:lineId",
  getCurrentStageStatusesByLine
);

// Get current status using line ID and stage number
// GET /api/stage-index-status/current/:lineId/:stageNo
router.get(
  "/current/:lineId/:stageNo",
  getCurrentStageStatus
);

// Existing stage-number endpoint
// GET /api/stage-index-status/41
router.get("/:stageNo", getStageResultByStageNo);

module.exports = router;