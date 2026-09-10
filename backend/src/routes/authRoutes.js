const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getStudents,
  getStudentById, // <-- 1. Importado aqui
  getProfile,
  updateProfile,
} = require("../controllers/authController");
const { verifyAdmin, verifyToken } = require("../middlewares/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/students", verifyAdmin, getStudents);

// Rota para o admin buscar os dados detalhados de um aluno específico por ID
router.get("/admin/students/:id", verifyAdmin, getStudentById); // <-- 2. Adicionado aqui

// Rotas de perfil protegidas pelo verifyToken
router.get("/profile", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);

module.exports = router;
