// // routes/processResultRoutes.js
// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/processResultController");

// /* ===============================
//    PROCESS RESULT ROUTES
// ================================ */

// router.get("/", controller.getAllProcessResults);
// router.get("/:result_id", controller.getProcessResultById);
// router.post("/", controller.createProcessResult);
// router.delete("/:result_id", controller.deleteProcessResult);
// router.put("/:result_id", controller.updateProcessResult);
// router.get("/withjoins", controller.getProcessResultswithjoins);


// module.exports = router;


// routes/processResultRoutes.js

const express = require("express");
const router = express.Router();
const controller = require("../controllers/processResultController");

/* ===============================
   PROCESS RESULT ROUTES
================================ */

// special route FIRST
router.get("/withjoins", controller.getProcessResultswithjoins);
router.get("/filter", controller.getProcessResultsFilter);

// standard CRUD
router.get("/", controller.getAllProcessResults);
router.post("/", controller.createProcessResult);

router.get(
  "/stages/line/:lineType",
  controller.getStagesByLine
);

router.get(
  "/line/:lineType",
  controller.getProcessResultsByLine
);

router.get("/:result_id", controller.getProcessResultById);
router.put("/:result_id", controller.updateProcessResult);
router.delete("/:result_id", controller.deleteProcessResult);

module.exports = router;