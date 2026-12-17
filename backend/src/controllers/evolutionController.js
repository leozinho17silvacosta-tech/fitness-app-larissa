const db = require("../config/db");

function getSaoPauloDateString(date = new Date()) {
  return date.toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

function formatRow(row) {
  const numericWeight =
    row.weight !== null && row.weight !== undefined
      ? Number(row.weight)
      : undefined;

  return {
    id: String(row.id),
    studentId: String(row.student_id),
    date: row.recorded_date || getSaoPauloDateString(new Date(row.created_at)),
    weight:
      typeof numericWeight === "number" && !Number.isNaN(numericWeight)
        ? `${numericWeight.toFixed(1)} kg`
        : undefined,
    weightValue:
      typeof numericWeight === "number" && !Number.isNaN(numericWeight)
        ? numericWeight
        : undefined,
    frontImage: row.front_image || "",
    sideImage: row.side_image || "",
    backImage: row.back_image || "",
    notes: row.notes || "",
    createdAt: row.created_at,
  };
}

async function getEvolutionLogs(req, res) {
  const { student_id } = req.params;

  if (req.user.role !== "admin" && String(req.user.id) !== String(student_id)) {
    return res.status(403).json({ error: "Acesso negado." });
  }

  try {
    const result = await db.query(
      `SELECT id, student_id, weight, front_image, side_image, back_image, notes, recorded_date, created_at
       FROM progress_photos
       WHERE student_id = $1
       ORDER BY created_at DESC, id DESC`,
      [student_id],
    );

    res.json(result.rows.map(formatRow));
  } catch (error) {
    console.error("Erro ao buscar evolução:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function createEvolutionLog(req, res) {
  const studentId = req.user.id;
  const { weightValue, frontImage, sideImage, backImage, notes } = req.body;

  if (!frontImage && !sideImage && !backImage) {
    return res
      .status(400)
      .json({ error: "Envie pelo menos uma foto para registrar." });
  }

  const parsedWeight =
    weightValue !== undefined && weightValue !== null && Number(weightValue) > 0
      ? Number(Number(weightValue).toFixed(1))
      : null;

  const recordedDate = getSaoPauloDateString(new Date());

  try {
    const inserted = await db.query(
      `INSERT INTO progress_photos
         (student_id, weight, front_image, side_image, back_image, notes, recorded_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        studentId,
        parsedWeight,
        frontImage || "",
        sideImage || "",
        backImage || "",
        (notes || "").trim() || "Registro de progresso corporal.",
        recordedDate,
      ],
    );

    res.status(201).json({
      message: "Evolução registrada com sucesso!",
      entry: formatRow(inserted.rows[0]),
    });
  } catch (error) {
    console.error("Erro ao criar evolução:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function updateEvolutionLog(req, res) {
  const { id } = req.params;
  const { weightValue, frontImage, sideImage, backImage, notes } = req.body;

  try {
    const existingRes = await db.query(
      "SELECT * FROM progress_photos WHERE id = $1",
      [id],
    );

    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: "Registro não encontrado." });
    }

    const existing = existingRes.rows[0];
    if (
      req.user.role !== "admin" &&
      String(existing.student_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: "Acesso negado." });
    }

    const nextWeight =
      weightValue !== undefined &&
      weightValue !== null &&
      Number(weightValue) > 0
        ? Number(Number(weightValue).toFixed(1))
        : existing.weight;

    const updated = await db.query(
      `UPDATE progress_photos
       SET weight = $1,
           front_image = $2,
           side_image = $3,
           back_image = $4,
           notes = $5
       WHERE id = $6
       RETURNING *`,
      [
        nextWeight,
        frontImage !== undefined ? frontImage : existing.front_image,
        sideImage !== undefined ? sideImage : existing.side_image,
        backImage !== undefined ? backImage : existing.back_image,
        notes !== undefined ? String(notes).trim() : existing.notes,
        id,
      ],
    );

    res.json({
      message: "Registro atualizado com sucesso!",
      entry: formatRow(updated.rows[0]),
    });
  } catch (error) {
    console.error("Erro ao atualizar evolução:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function deleteEvolutionLog(req, res) {
  const { id } = req.params;

  try {
    const existingRes = await db.query(
      "SELECT id, student_id FROM progress_photos WHERE id = $1",
      [id],
    );

    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: "Registro não encontrado." });
    }

    const existing = existingRes.rows[0];
    if (
      req.user.role !== "admin" &&
      String(existing.student_id) !== String(req.user.id)
    ) {
      return res.status(403).json({ error: "Acesso negado." });
    }

    await db.query("DELETE FROM progress_photos WHERE id = $1", [id]);
    res.json({ message: "Registro removido com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir evolução:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

module.exports = {
  getEvolutionLogs,
  createEvolutionLog,
  updateEvolutionLog,
  deleteEvolutionLog,
};
