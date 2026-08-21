// routes/productionReceiptRecipeRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/productionReceiptRecipeController");

/* ===============================
   PRODUCTION RECEIPT ROUTES
================================ */

router.get("/", controller.getAllProductionReceipts);
router.get("/:receipt_id", controller.getProductionReceiptById);
router.post("/", controller.createProductionReceipt);
router.delete("/:receipt_id", controller.deleteProductionReceipt);

module.exports = router;
