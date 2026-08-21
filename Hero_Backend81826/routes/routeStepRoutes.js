
// const express = require("express");
// const router = express.Router();
// const routeStepController = require("../controllers/routeStepController");

// // new specific routes first
// router.get("/models/by-line/:lineId", routeStepController.getModelsByLine);
// router.get("/bypass/by-model", routeStepController.getBypassRouteStepsByModel);
// router.put("/bypass/bulk/update", routeStepController.bulkUpdateRouteStepBypass);
// router.put("/bypass/:routeStepId", routeStepController.updateRouteStepBypass);

// // existing generic CRUD after that
// router.get("/", routeStepController.getAllRouteSteps);
// router.get("/:route_step_id", routeStepController.getRouteStepById);
// router.post("/", routeStepController.createRouteStep);
// router.put("/:route_step_id", routeStepController.updateRouteStep);
// router.delete("/:route_step_id", routeStepController.deleteRouteStep);

// module.exports = router;



const express = require("express");
const router = express.Router();

const routeStepController = require("../controllers/routeStepController");

/* =========================================================
   NEW STAGE-LEVEL BYPASS APIs
   IMPORTANT:
   Keep these routes BEFORE /bypass/:routeStepId
   otherwise Express can treat "stage" or "stages" as routeStepId.
========================================================= */

/**
 * GET stages by selected line for new bypass master UI
 * Frontend:
 * GET /api/route-steps/bypass/stages/by-line/:lineId
 */
router.get(
  "/bypass/stages/by-line/:lineId",
  routeStepController.getBypassStagesByLine
);

/**
 * Bulk update all stages of selected line
 * Frontend:
 * PUT /api/route-steps/bypass/stages/bulk/update
 */
router.put(
  "/bypass/stages/bulk/update",
  routeStepController.bulkUpdateStageBypassByLine
);

/**
 * Update one selected stage for all models/routes
 * Frontend:
 * PUT /api/route-steps/bypass/stage/:stageId
 */
router.put(
  "/bypass/stage/:stageId",
  routeStepController.updateStageBypassForAllModels
);

/* =========================================================
   OLD MODEL-WISE BYPASS APIs
   Kept for compatibility.
   Current old frontend was using these model-wise APIs.
========================================================= */

/**
 * Get models by selected line
 * Old frontend:
 * GET /api/route-steps/models/by-line/:lineId
 */
router.get(
  "/models/by-line/:lineId",
  routeStepController.getModelsByLine
);

/**
 * Get route steps by line + model
 * Old frontend:
 * GET /api/route-steps/bypass/by-model?line_id=&model_code=
 */
router.get(
  "/bypass/by-model",
  routeStepController.getBypassRouteStepsByModel
);

/**
 * Old model-wise bulk update
 * Old frontend:
 * PUT /api/route-steps/bypass/bulk/update
 */
router.put(
  "/bypass/bulk/update",
  routeStepController.bulkUpdateRouteStepBypass
);

/**
 * Old single route step bypass update
 * Old frontend:
 * PUT /api/route-steps/bypass/:routeStepId
 */
router.put(
  "/bypass/:routeStepId",
  routeStepController.updateRouteStepBypass
);

/* =========================================================
   NORMAL ROUTE STEP CRUD APIs
========================================================= */

/**
 * Get all route steps
 * GET /api/route-steps
 */
router.get("/", routeStepController.getAllRouteSteps);

/**
 * Get route step by id
 * GET /api/route-steps/:route_step_id
 */
router.get("/:route_step_id", routeStepController.getRouteStepById);

/**
 * Create route step
 * POST /api/route-steps
 */
router.post("/", routeStepController.createRouteStep);

/**
 * Update full route step
 * PUT /api/route-steps/:route_step_id
 */
router.put("/:route_step_id", routeStepController.updateRouteStep);

/**
 * Delete route step
 * DELETE /api/route-steps/:route_step_id
 */
router.delete("/:route_step_id", routeStepController.deleteRouteStep);

module.exports = router;