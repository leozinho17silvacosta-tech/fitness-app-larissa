const db = require("../config/db");

const ACHIEVEMENT_XP_MAP = {
  "first-workout": 100,
  "streak-3": 200,
  "total-5": 250,
  "morning-grind": 250,
  "night-owl": 250,
  "streak-5": 300,
  "weekend-warrior": 400,
  "total-10": 500,
  "weekly-4-days": 600,
  "total-20": 850,
  "streak-14": 1000,
  "total-30": 2000,
};

async function getStudentGamification(req, res) {
  const { student_id } = req.params;

  if (req.user.role !== "admin" && String(req.user.id) !== String(student_id)) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  try {
    const result = await db.query(
      `SELECT achievement_id, xp_awarded, claimed_at
       FROM student_achievements
       WHERE student_id = $1
       ORDER BY claimed_at DESC`,
      [student_id],
    );

    const claimedIds = result.rows.map((row) => row.achievement_id);
    const bonusXp = result.rows.reduce(
      (sum, row) => sum + Number(row.xp_awarded || 0),
      0,
    );

    res.json({
      claimedIds,
      bonusXp,
      records: result.rows,
    });
  } catch (error) {
    console.error("Erro ao buscar conquistas do aluno:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function claimAchievement(req, res) {
  const studentId = req.user.id;
  const { achievementId } = req.body;

  if (!achievementId || !ACHIEVEMENT_XP_MAP[achievementId]) {
    return res.status(400).json({ error: "Conquista inválida." });
  }

  const xpAwarded = ACHIEVEMENT_XP_MAP[achievementId];

  try {
    await db.query(
      `INSERT INTO student_achievements (student_id, achievement_id, xp_awarded)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, achievement_id) DO NOTHING`,
      [studentId, achievementId, xpAwarded],
    );

    const result = await db.query(
      `SELECT achievement_id, xp_awarded, claimed_at
       FROM student_achievements
       WHERE student_id = $1
       ORDER BY claimed_at DESC`,
      [studentId],
    );

    const claimedIds = result.rows.map((row) => row.achievement_id);
    const bonusXp = result.rows.reduce(
      (sum, row) => sum + Number(row.xp_awarded || 0),
      0,
    );

    res.status(201).json({
      message: "Conquista resgatada com sucesso!",
      claimedIds,
      bonusXp,
    });
  } catch (error) {
    console.error("Erro ao resgatar conquista:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

module.exports = {
  getStudentGamification,
  claimAchievement,
};
