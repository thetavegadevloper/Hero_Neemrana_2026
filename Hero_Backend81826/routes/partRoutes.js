// routes/partRoutes.js
const express = require("express");
const router = express.Router();
const partController = require("../controllers/partController");

/* ===============================
   PART MASTER ROUTES
================================ */

router.get("/", partController.getAllParts);
router.get("/:part_id", partController.getPartById);
router.post("/", partController.createPart);
router.put("/:part_id", partController.updatePart);
router.delete("/:part_id", partController.deletePart);

module.exports = router;
