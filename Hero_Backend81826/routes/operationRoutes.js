// routes/operationRoutes.js
const express = require("express");
const router = express.Router();
const operationController = require("../controllers/operationController");

/* ===============================
   OPERATION MASTER ROUTES
================================ */

router.get("/", operationController.getAllOperations);
router.get("/:operation_id", operationController.getOperationById);
router.post("/", operationController.createOperation);
router.put("/:operation_id", operationController.updateOperation);
router.delete("/:operation_id", operationController.deleteOperation);

module.exports = router;
