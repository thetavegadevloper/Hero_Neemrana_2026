const express = require("express");
const router = express.Router();

const reworkController = require("../controllers/reworkController");

/* =====================================================
   REWORK ROUTES
===================================================== */

router.post("/detect-model", reworkController.detectReworkModel);


router.post("/route-stages", reworkController.getReworkRouteStages);

router.post("/manual/save", reworkController.saveManualRework);


router.post(
  "/inline/validate",
  reworkController.validateInlineReworkPlan
);

router.post("/inline/save", reworkController.saveInlineRework);

router.get(
  "/inline/plans",
  reworkController.getAllInlineReworkPlans
);

router.put(
  "/inline/:inline_rework_id",
  reworkController.updateInlineReworkPlan
);


module.exports = router;