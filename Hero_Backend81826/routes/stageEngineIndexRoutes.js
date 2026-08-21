

// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/stageEngineIndexController");

// /* ===============================
//    STAGE ENGINE INDEX ROUTES
// ================================ */

// // Engine index - get all
// router.get("/", controller.getAllStageEngineIndex);

// // Frame/VIN index - get all
// // Final URL will be:
// // /api/stage-engine-index/stage-vin-index
// router.get("/stage-vin-index", controller.getAllStageVinIndex);

// // Get current engine/vin by stage_no
// router.get(
//   "/current-by-stage-no/:stage_no",
//   controller.getCurrentStageIndexByStageNo
// );

// // Get by engine_no
// router.get("/engine-no/:engine_no", controller.getStageEngineIndexByEngineNo);

// // Get missing stages by engine_no
// router.get(
//   "/missing-stages/:engine_no",
//   controller.getMissingStagesByEngineNo
// );



// // Get by stage_engine_id
// router.get("/id/:stage_engine_id", controller.getStageEngineIndexById);

// // Get by stage_code
// router.get("/stage-code/:stage_code", controller.getStageEngineIndexByStageCode);

// // Create
// router.post("/", controller.createStageEngineIndex);

// // Update by stage_engine_id
// router.put("/id/:stage_engine_id", controller.updateStageEngineIndexById);

// // Update by stage_code
// router.put("/stage-code/:stage_code", controller.updateStageEngineIndexByStageCode);

// // Delete by stage_engine_id
// router.delete("/id/:stage_engine_id", controller.deleteStageEngineIndexById);

// module.exports = router;






const express = require("express");
const router = express.Router();
const controller = require("../controllers/stageEngineIndexController");

/* ===============================
   STAGE ENGINE INDEX ROUTES
================================ */

// Engine index - get all
router.get("/", controller.getAllStageEngineIndex);

// Frame/VIN index - get all
// Final URL will be:
// /api/stage-engine-index/stage-vin-index
router.get("/stage-vin-index", controller.getAllStageVinIndex);

// Get current engine/vin by stage_no
router.get(
  "/current-by-stage-no/:stage_no",
  controller.getCurrentStageIndexByStageNo
);

// Get by engine_no
router.get("/engine-no/:engine_no", controller.getStageEngineIndexByEngineNo);

// Get missing stages by engine_no
router.get(
  "/missing-stages/:engine_no",
  controller.getMissingStagesByEngineNo
);

router.get(
  "/missing-stages-grouped/:engine_no",
  controller.getMissingStagesByEngineNoGrouped
);



// Get by stage_engine_id
router.get("/id/:stage_engine_id", controller.getStageEngineIndexById);

// Get by stage_code
router.get("/stage-code/:stage_code", controller.getStageEngineIndexByStageCode);

// Create
router.post("/", controller.createStageEngineIndex);

// Update by stage_engine_id
router.put("/id/:stage_engine_id", controller.updateStageEngineIndexById);

// Update by stage_code
router.put("/stage-code/:stage_code", controller.updateStageEngineIndexByStageCode);

// Delete by stage_engine_id
router.delete("/id/:stage_engine_id", controller.deleteStageEngineIndexById);

module.exports = router;