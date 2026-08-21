// routes/partBarcodeRuleRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/partBarcodeRuleController");

/* ===============================
   PART BARCODE RULE ROUTES
================================ */

router.get("/", controller.getAllBarcodeRules);
router.get("/:rule_id", controller.getBarcodeRuleById);
router.post("/", controller.createBarcodeRule);
router.put("/:rule_id", controller.updateBarcodeRule);
router.delete("/:rule_id", controller.deleteBarcodeRule);

module.exports = router;
