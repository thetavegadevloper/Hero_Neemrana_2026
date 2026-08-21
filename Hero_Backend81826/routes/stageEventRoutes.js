

// routes/stageEventRoutes.js
const express = require("express");
const router = express.Router();

const stageEventController = require("../controllers/stageEventController");

router.post("/bypass-logs", stageEventController.createBypassLog);

router.get("/bypass-logs/all", stageEventController.getAllBypassLogs);

router.get("/current-engine", stageEventController.getCurrentEngine);

router.get(
  "/current-engine-by-stage/:stage_id",
  stageEventController.getCurrentEngineByStage
);

router.get("/", stageEventController.getAllStageEvents);

router.post("/", stageEventController.createStageEvent);

router.get("/:event_id", stageEventController.getStageEventById);

router.delete("/:event_id", stageEventController.deleteStageEvent);

module.exports = router;