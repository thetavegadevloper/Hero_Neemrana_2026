// routes/plcTagRoutes.js
const express = require("express");
const router = express.Router();
const plcTagController = require("../controllers/masterplcTagController");

router.post("/", plcTagController.createPlcTag);
router.get("/", plcTagController.getAllPlcTags);
router.get("/stage/:stageId", plcTagController.getPlcTagsByStage);
router.get("/:id", plcTagController.getPlcTagById);
router.put("/:id", plcTagController.updatePlcTag);
router.delete("/:id", plcTagController.deletePlcTag);

module.exports = router;