const pool = require("../config/db");

const createRoutine = async (req, res) => {
  try {
    const { studentId, title, description } = req.body;
    const adminId = req.user?.id;

    if (!studentId || !title || !description) {
      return res
        .status(400)
        .json({ error: "Preencha todos os campos obrigatórios." });
    }

    const query = `
      INSERT INTO routines (student_id, admin_id, title, description)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [studentId, adminId, title, description];
    const newRoutine = await pool.query(query, values);

    res.status(201).json({
      message: "Rotina criada com sucesso!",
      routine: newRoutine.rows[0],
    });
  } catch (err) {
    console.error("Erro ao criar rotina:", err);
    res.status(500).json({ error: "Erro interno no servidor." });
  }
};

const getStudentRoutines = async (req, res) => {
  try {
    const studentId =
      req.user.role === "student" ? req.user.id : req.query.studentId;

    if (!studentId) {
      return res.status(400).json({ error: "ID do aluno não fornecido." });
    }

    const query = `
      SELECT * FROM routines 
      WHERE student_id = $1 
      ORDER BY created_at DESC;
    `;

    const result = await pool.query(query, [studentId]);
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar rotinas:", err);
    res.status(500).json({ error: "Erro interno no servidor." });
  }
};

const deleteRoutine = async (req, res) => {
  try {
    const { id } = req.params;

    const query = `DELETE FROM routines WHERE id = $1 RETURNING *;`;
    const result = await pool.query(query, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Rotina não encontrada." });
    }

    return res.status(200).json({ message: "Rotina excluída com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir rotina:", error);
    return res
      .status(500)
      .json({ error: "Erro ao excluir rotina no servidor." });
  }
};

const updateRoutine = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    const query = `
      UPDATE routines 
      SET title = $1, description = $2 
      WHERE id = $3 
      RETURNING *;
    `;

    const result = await pool.query(query, [title, description, id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Rotina não encontrada." });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erro ao atualizar rotina:", error);
    return res
      .status(500)
      .json({ error: "Erro ao atualizar rotina no servidor." });
  }
};

module.exports = {
  createRoutine,
  getStudentRoutines,
  deleteRoutine,
  updateRoutine,
};
