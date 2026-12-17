const express = require("express");
const router = express.Router();
const {
  getEvolutionLogs,
  createEvolutionLog,
  updateEvolutionLog,
  deleteEvolutionLog,
} = require("../controllers/evolutionController");
const { verifyToken } = require("../middlewares/authMiddleware");

router.get("/:student_id", verifyToken, getEvolutionLogs);
router.post("/", verifyToken, createEvolutionLog);
router.put("/:id", verifyToken, updateEvolutionLog);
router.delete("/:id", verifyToken, deleteEvolutionLog);

module.exports = router;
