// routes/plcTagRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/masterplcTagController");

/* ===============================
   PLC TAG MASTER ROUTES
================================ */

router.get("/", controller.getAllPlcTags);
router.get("/:tag_id", controller.getPlcTagById);
router.post("/", controller.createPlcTag);
router.put("/:tag_id", controller.updatePlcTag);
router.delete("/:tag_id", controller.deletePlcTag);

module.exports = router;
