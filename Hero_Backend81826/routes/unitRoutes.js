// routes/unitRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/unitController");

/* ===============================
   UNIT TRANSACTION ROUTES
================================ */

router.get("/", controller.getAllUnits);
router.get("/:unit_id", controller.getUnitById);
router.post("/", controller.createUnit);
router.delete("/:unit_id", controller.deleteUnit);

module.exports = router;
