// routes/pokayokeResultRoutes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/pokayokeResultController");

/* ===============================
   POKAYOKE RESULT ROUTES
================================ */

router.get("/", controller.getAllPokayokeResults);
router.get("/:py_id", controller.getPokayokeResultById);
router.post("/", controller.createPokayokeResult);
router.delete("/:py_id", controller.deletePokayokeResult);

module.exports = router;
