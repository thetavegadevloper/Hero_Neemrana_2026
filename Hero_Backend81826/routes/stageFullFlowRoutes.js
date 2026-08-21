



// const express = require("express");
// const router = express.Router();
// const controller = require("../controllers/stageFullFlowController");


// router.get("/traceability-data", controller.getTraceabilityDashboardData);
// router.get(
//   "/hourly-production-shift", controller.getHourlyProductionShiftWise
// );
// router.get(
//   "/process",
//   controller.getProcessStageDashboard
// );
// router.get(
//   "/part-scan",
//   controller.getPartScanStageDashboard
// );

// module.exports = router;




const express = require("express");
const router = express.Router();
const controller = require("../controllers/stageFullFlowController");


router.get("/traceability-data", controller.getTraceabilityDashboardData);
router.get(
  "/hourly-production-shift", controller.getHourlyProductionShiftWise
);
router.get(
  "/process",
  controller.getProcessStageDashboard
);
router.get(
  "/part-scan",
  controller.getPartScanStageDashboard
);

router.get(
  "/engine-scan",
  controller.getEngineScanDashboard
);
router.get(
  "/vin-scan",
  controller.getVinScanDashboard
);


module.exports = router;