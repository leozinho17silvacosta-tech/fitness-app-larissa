const express = require("express");
const router = express.Router();
const {
  createWorkout,
  getWorkouts,
  completeWorkout,
  updateWorkoutDay,
  deleteWorkout, // 🚀 Importado
  updateWorkout, // 🚀 Importado
} = require("../controllers/workoutController");
const { verifyToken, verifyAdmin } = require("../middlewares/authMiddleware");

router.post("/", verifyAdmin, createWorkout);
router.get("/:student_id", verifyToken, getWorkouts);
router.patch("/:id/complete", verifyToken, completeWorkout);

// Rota para atualizar o dia do treino
router.patch("/:id", verifyToken, updateWorkoutDay);

// 🚀 Nova rota para excluir o treino (protegida para admin)
router.delete("/:id", verifyAdmin, deleteWorkout);

// 🚀 Nova rota para editar/atualizar o treino completo (protegida para admin)
router.put("/:id", verifyAdmin, updateWorkout);

module.exports = router;
