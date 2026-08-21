const express = require("express");
const router = express.Router();

const {
  getAllPlcTags,
  getPlcTagById,
  createPlcTag,
  updatePlcTag,
  deletePlcTag,
} = require("../controllers/dataRegistersController");

router.get("/", getAllPlcTags);
router.get("/:id", getPlcTagById);
router.post("/", createPlcTag);
router.put("/:id", updatePlcTag);
router.delete("/:id", deletePlcTag);

module.exports = router;