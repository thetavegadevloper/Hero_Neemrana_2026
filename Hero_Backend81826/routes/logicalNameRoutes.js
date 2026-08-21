const express = require("express");
const router = express.Router();
const logicalNameController = require("../controllers/logicalNameController");

/* ===============================
   LOGICAL NAME ROUTES
=============================== */

router.post("/", logicalNameController.createLogicalName);
router.get("/", logicalNameController.getAllLogicalNames);
router.get("/:id", logicalNameController.getLogicalNameById);
router.put("/:id", logicalNameController.updateLogicalName);
router.delete("/:id", logicalNameController.deleteLogicalName);

module.exports = router;