const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Rota para buscar os dados de um aluno específico pelo ID
router.get("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Consulta no banco de dados (ajuste o nome da tabela se necessário, ex: "users")
    const result = await db.query(
      "SELECT id, name, email, phone, bio, goal, experience_level, avatar_url, banner_url, nickname FROM users WHERE id = $1",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Aluno não encontrado." });
    }

    return res.json(result.rows[0]);
  } catch (err) {
    console.error("Erro ao buscar perfil do aluno:", err);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
});

module.exports = router;
