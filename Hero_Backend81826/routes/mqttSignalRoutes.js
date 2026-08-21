// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/mqttSignalController");

// router.post("/", controller.createMqttSignal);
// router.get("/", controller.getAllMqttSignals);
// router.get("/:id", controller.getMqttSignalById);
// router.put("/:id", controller.updateMqttSignal);
// router.delete("/:id", controller.deleteMqttSignal);
// router.patch("/toggle/:id", controller.toggleActive);
// router.get("/by-stage-no/:stage_no", controller.getSignalsByStageNo);

// module.exports = router;


const express = require("express");
const router = express.Router();
const controller = require("../controllers/mqttSignalController");

/* ============================================================
   SPECIAL ROUTES FIRST (Important Order)
============================================================ */

// Get active signals by stage_no
router.get("/by-stage-no/:stage_no", controller.getSignalsByStageNo);

// Toggle active (UUID)
router.patch("/toggle/:id", controller.toggleActive);


/* ============================================================
   CRUD ROUTES
============================================================ */

// Create
router.post("/", controller.createMqttSignal);

// Get all (optional ?stage_id=uuid)
router.get("/", controller.getAllMqttSignals);

// Get by UUID
router.get("/:id", controller.getMqttSignalById);

// Update by UUID
router.put("/:id", controller.updateMqttSignal);

// Delete by UUID
router.delete("/:id", controller.deleteMqttSignal);

module.exports = router;