// routes/routePartRequirementRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/routePartRequirementController");

/* ===============================
   ROUTE PART REQUIREMENT ROUTES
================================ */

router.get("/", controller.getAllRequirements);
router.get("/:req_id", controller.getRequirementById);
router.post("/", controller.createRequirement);
router.put("/:req_id", controller.updateRequirement);
router.delete("/:req_id", controller.deleteRequirement);

module.exports = router;
