// routes/recipePartScanRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipePartScanController");

/* ===============================
   RECIPE PART SCAN ROUTES
================================ */

router.get("/", controller.getAllRecipePartScan);
router.get("/:recipe_id", controller.getRecipePartScanById);
router.post("/", controller.createRecipePartScan);
router.put("/:recipe_id", controller.updateRecipePartScan);
router.delete("/:recipe_id", controller.deleteRecipePartScan);

module.exports = router;
