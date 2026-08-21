// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/ReworkController");

// /* ===============================
//    REWORK ROUTES
// ================================ */

// // Get all rework records
// router.get("/", controller.getAllReworks);

// // Get by rework_id
// router.get("/id/:rework_id", controller.getReworkById);

// // Get by engine_no
// router.get("/engine/:engine_no", controller.getReworksByEngineNo);

// // Create rework record
// router.post("/", controller.createRework);

// module.exports = router;



const express = require("express");
const router = express.Router();
const controller = require("../controllers/androidrework");

/* ===============================
   REWORK ROUTES
================================ */

// Get all rework records
router.get("/", controller.getAllReworks);

// Get by rework_id
router.get("/id/:rework_id", controller.getReworkById);

// Get by engine_no
router.get("/engine/:engine_no", controller.getReworksByEngineNo);

// Create rework record with optional image upload
router.post("/", controller.uploadAsset, controller.createRework);

router.delete("/:rework_id", controller.deleteReworkById);

module.exports = router;