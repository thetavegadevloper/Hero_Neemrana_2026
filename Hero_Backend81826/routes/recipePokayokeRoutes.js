// routes/recipePokayokeRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/recipePokayokeController");

/* ===============================
   RECIPE POKAYOKE ROUTES
================================ */

router.get("/", controller.getAllRecipePokayoke);
router.get("/:recipe_id", controller.getRecipePokayokeById);
router.post("/", controller.createRecipePokayoke);
router.put("/:recipe_id", controller.updateRecipePokayoke);
router.delete("/:recipe_id", controller.deleteRecipePokayoke);

module.exports = router;
