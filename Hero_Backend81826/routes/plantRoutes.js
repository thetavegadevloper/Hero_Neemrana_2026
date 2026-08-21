// routes/plantRoutes.js
const express = require("express");
const router = express.Router();
const plantController = require("../controllers/plantController");

/* ===============================
   PLANT MASTER ROUTES
================================ */

router.get("/", plantController.getAllPlants);
router.get("/:plant_id", plantController.getPlantById);
router.post("/", plantController.createPlant);
router.put("/:plant_id", plantController.updatePlant);
router.delete("/:plant_id", plantController.deletePlant);

module.exports = router;
