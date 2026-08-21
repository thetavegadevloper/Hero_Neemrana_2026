// //stageResultRoutes.js

// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/stageResultController");

// // Get latest results for a line
// router.get("/line/:line_id", controller.getLatestStageResultsByLine);

// // Get result by stage number
// router.get("/stage/:stage_no", controller.getStageResultByStageNo);

// // Create or update stage result
// router.post("/", controller.updateStageResult);

// // Bulk set IN PROGRESS (called on PITCH)
// router.post("/bulk-in-progress", controller.bulkSetInProgress);

// // Set pending stages to NOK (called on PRE-PITCH)
// router.post("/bulk-nok-pending", controller.setPendingStagesToNok);

// module.exports = router;




// stageResultRoutes.js

const express = require("express");
const router = express.Router();

const controller = require(
  "../controllers/stageResultController"
);

// PITCH / FRAMEPITCH
// All active stages of the supplied line become IN PROGRESS
router.post(
  "/bulk-in-progress",
  controller.bulkSetInProgress
);

// PrePitch / FramePrePitch
// Only stages currently at status 2 become status 0
router.post(
  "/bulk-nok-pending",
  controller.setPendingStagesToNok
);

// Individual ST{stage_no}_Result update
router.post(
  "/",
  controller.updateStageResult
);

// Get latest results for one line
router.get(
  "/line/:line_id",
  controller.getLatestStageResultsByLine
);

// Get result by stage number
router.get(
  "/stage/:stage_no",
  controller.getStageResultByStageNo
);

module.exports = router;