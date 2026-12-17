const express = require("express");
const router = express.Router();
const {
  createWorkout,
  getWorkouts,
  getWorkoutHistory,
  deleteWorkoutHistory,
  completeWorkout,
  updateWorkoutDay,
  deleteWorkout,
  updateWorkout,
} = require("../controllers/workoutController");
const { verifyToken, verifyAdmin } = require("../middlewares/authMiddleware");

router.post("/", verifyAdmin, createWorkout);
router.get("/history/:student_id", verifyToken, getWorkoutHistory);
router.delete("/history/:history_id", verifyToken, deleteWorkoutHistory);
router.get("/:student_id", verifyToken, getWorkouts);
router.patch("/:id/complete", verifyToken, completeWorkout);
router.patch("/:id", verifyToken, updateWorkoutDay);
router.delete("/:id", verifyAdmin, deleteWorkout);
router.put("/:id", verifyAdmin, updateWorkout);

module.exports = router;
