const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 1. Buscar histórico filtrando por quem está solicitando (?type=user ou ?type=admin)
router.get("/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.query.adminId || 3;
    const requesterType = req.query.type || "user"; // 'user' ou 'admin'

    const query = `
      SELECT * FROM messages 
      WHERE ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1))
      AND CASE 
        WHEN $3 = 'user' THEN deleted_by_user = FALSE
        WHEN $3 = 'admin' THEN deleted_by_admin = FALSE
        ELSE TRUE
      END
      ORDER BY id ASC
    `;

    const result = await db.query(query, [adminId, userId, requesterType]);
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar histórico:", err);
    res.status(500).json({ error: "Erro ao buscar histórico" });
  }
});

// 2. Limpar histórico de forma independente (Soft Delete)
router.patch("/history/clear/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.query.adminId || 3;
    const { requesterType } = req.body; // Espera { requesterType: 'user' } ou { requesterType: 'admin' }

    if (requesterType === "user") {
      await db.query(
        `
        UPDATE messages 
        SET deleted_by_user = TRUE 
        WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
      `,
        [adminId, userId],
      );
    } else if (requesterType === "admin") {
      await db.query(
        `
        UPDATE messages 
        SET deleted_by_admin = TRUE 
        WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
      `,
        [adminId, userId],
      );
    }

    res.json({ message: "Histórico limpo com sucesso para o solicitante." });
  } catch (err) {
    console.error("Erro ao limpar histórico:", err);
    res.status(500).json({ error: "Erro ao limpar histórico" });
  }
});

module.exports = router;
