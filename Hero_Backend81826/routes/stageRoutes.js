// routes/stageRoutes.js
const express = require("express");
const router = express.Router();
const stageController = require("../controllers/stageController");

/* ===============================
   STAGE MASTER ROUTES
================================ */
router.get("/details/by-stage-no/:stage_no", stageController.getStageDetailsByStageNo);

router.get("/", stageController.getAllStages);
router.get("/:stage_id", stageController.getStageById);
router.post("/", stageController.createStage);
router.put("/:stage_id", stageController.updateStage);
router.delete("/:stage_id", stageController.deleteStage);


module.exports = router;
