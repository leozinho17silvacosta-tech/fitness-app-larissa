const express = require("express");
const router = express.Router();
const {
  createRoutine,
  getStudentRoutines,
  deleteRoutine,
  updateRoutine,
} = require("../controllers/routineController");
const { verifyToken } = require("../middlewares/authMiddleware");

router.post("/", verifyToken, createRoutine);
router.get("/", verifyToken, getStudentRoutines);
router.delete("/:id", verifyToken, deleteRoutine);
router.put("/:id", verifyToken, updateRoutine);

module.exports = router;
