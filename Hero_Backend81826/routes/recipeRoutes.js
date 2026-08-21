// routes/recipeRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipeController");

/* ===============================
   RECIPE MASTER ROUTES
================================ */

router.get("/", controller.getAllRecipes);
router.get("/:recipe_id", controller.getRecipeById);
router.post("/", controller.createRecipe);
router.put("/:recipe_id", controller.updateRecipe);
router.delete("/:recipe_id", controller.deleteRecipe);

module.exports = router;
