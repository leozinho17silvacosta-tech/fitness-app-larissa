const db = require("../config/db");

async function createWorkout(req, res) {
  const { student_id, day, title, description, exercises } = req.body;
  try {
    const newWorkout = await db.query(
      "INSERT INTO workouts (student_id, day, title, description, exercises) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [student_id, day, title, description, JSON.stringify(exercises)],
    );
    res.status(201).json({ message: "Criado!", workout: newWorkout.rows[0] });
  } catch (error) {
    console.error("Erro ao criar treino:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function getWorkouts(req, res) {
  const { student_id } = req.params;
  try {
    const workouts = await db.query(
      "SELECT * FROM workouts WHERE student_id = $1 ORDER BY created_at DESC",
      [student_id],
    );
    res.json(workouts.rows);
  } catch (error) {
    console.error("Erro ao buscar treinos:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function completeWorkout(req, res) {
  const { id } = req.params;
  try {
    const updated = await db.query(
      "UPDATE workouts SET completed = NOT completed WHERE id = $1 RETURNING *",
      [id],
    );
    res.json({ message: "Atualizado!", workout: updated.rows[0] });
  } catch (error) {
    console.error("Erro ao completar treino:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function updateWorkoutDay(req, res) {
  const { id } = req.params;
  const { day } = req.body;
  try {
    const updated = await db.query(
      "UPDATE workouts SET day = $1 WHERE id = $2 RETURNING *",
      [day, id],
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "Treino não encontrado." });
    }

    res.json({
      message: "Dia do treino atualizado!",
      workout: updated.rows[0],
    });
  } catch (error) {
    console.error("Erro ao atualizar o dia do treino:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function deleteWorkout(req, res) {
  const { id } = req.params;
  try {
    const deleted = await db.query(
      "DELETE FROM workouts WHERE id = $1 RETURNING *",
      [id],
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: "Treino não encontrado." });
    }

    res.json({ message: "Treino excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir treino:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function updateWorkout(req, res) {
  const { id } = req.params;
  const { day, title, description, exercises } = req.body;
  try {
    const updated = await db.query(
      "UPDATE workouts SET day = $1, title = $2, description = $3, exercises = $4 WHERE id = $5 RETURNING *",
      [day, title, description, JSON.stringify(exercises), id],
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "Treino não encontrado." });
    }

    res.json({
      message: "Treino atualizado com sucesso!",
      workout: updated.rows[0],
    });
  } catch (error) {
    console.error("Erro ao atualizar treino:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

module.exports = {
  createWorkout,
  getWorkouts,
  completeWorkout,
  updateWorkoutDay,
  deleteWorkout,
  updateWorkout,
};
