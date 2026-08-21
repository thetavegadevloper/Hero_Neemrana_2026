// routes/recipeProcessRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipeProcessController");

/* ===============================
   RECIPE PROCESS ROUTES
================================ */

router.get("/", controller.getAllRecipeProcess);
router.get("/:recipe_id", controller.getRecipeProcessByRecipeId);
router.post("/", controller.createRecipeProcess);
router.put("/:recipe_id", controller.updateRecipeProcess);
router.delete("/:recipe_id", controller.deleteRecipeProcess);

module.exports = router;
