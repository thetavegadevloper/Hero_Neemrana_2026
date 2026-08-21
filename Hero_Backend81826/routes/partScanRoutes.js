// // routes/partScanRoutes.js
// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/partScanController");

// /* ===============================
//    PART SCAN ROUTES
// ================================ */

// router.get("/filter", controller.getPartScanWithJoins);
// router.get("/bymodelbarcode", controller.checkPartScanByModelAndBarcode);

// router.get("/", controller.getAllPartScans);
// router.get("/:scan_id", controller.getPartScanById);
// router.post("/", controller.createPartScan);
// router.delete("/:scan_id", controller.deletePartScan);

// module.exports = router;




// routes/partScanRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/partScanController");

/* ===============================
   PART SCAN ROUTES
================================ */

// Specific routes first
router.get("/filter", controller.getPartScanWithJoins);
router.get("/bymodelbarcode", controller.checkPartScanByModelAndBarcode);
router.get("/check-duplicate-by-vin", controller.checkDuplicateByVin);
router.get("/check-barcode-used", controller.checkBarcodeAlreadyUsed);

// Main CRUD routes
router.get("/", controller.getAllPartScans);
router.post("/", controller.createPartScan);

router.get(
  "/engine-vin-scans",
  controller.getEngineVinScansForPartReport
);

router.get(
  "/stages/line/:lineType",
  controller.getPartScanStagesByLine
);

router.get("/line/:lineType", controller.getPartScansByLine);

router.get(
  "/completion-status",
  controller.checkPartScanCompletionStatus,
);



// Dynamic routes always last
router.get("/:scan_id", controller.getPartScanById);
router.delete("/:scan_id", controller.deletePartScan);

module.exports = router;



