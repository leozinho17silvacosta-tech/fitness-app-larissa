const db = require("../config/db");

function getSaoPauloTimestampString(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const formatted = formatter.format(date).replace(" ", "T");
  return `${formatted}-03:00`;
}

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

async function getWorkoutHistory(req, res) {
  const { student_id } = req.params;
  try {
    const history = await db.query(
      `SELECT
         id::text AS "historyId",
         workout_id::text AS "workoutId",
         day,
         title,
         description,
         exercises,
         completed_at AS "completedAt"
       FROM workout_history
       WHERE student_id = $1
       ORDER BY completed_at DESC`,
      [student_id],
    );
    res.json(history.rows);
  } catch (error) {
    console.error("Erro ao buscar histórico de treinos:", error);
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

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "Treino não encontrado." });
    }

    const workout = updated.rows[0];

    if (workout.completed === true) {
      await db.query(
        `INSERT INTO workout_history (student_id, workout_id, day, title, description, exercises, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          workout.student_id,
          workout.id,
          workout.day || null,
          workout.title,
          workout.description || "",
          JSON.stringify(workout.exercises || []),
          getSaoPauloTimestampString(new Date()),
        ],
      );
    }

    res.json({ message: "Atualizado!", workout });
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

async function deleteWorkoutHistory(req, res) {
  const { history_id } = req.params;
  try {
    const existing = await db.query(
      "SELECT id, student_id FROM workout_history WHERE id = $1",
      [history_id],
    );

    if (existing.rows.length === 0) {
      return res
        .status(404)
        .json({ error: "Registro de histórico não encontrado." });
    }

    const row = existing.rows[0];
    if (
      req.user.role !== "admin" &&
      String(row.student_id) !== String(req.user.id)
    ) {
      return res
        .status(403)
        .json({ error: "Sem permissão para excluir este registro." });
    }

    await db.query("DELETE FROM workout_history WHERE id = $1", [history_id]);
    res.json({ message: "Registro excluído do histórico!" });
  } catch (error) {
    console.error("Erro ao excluir registro do histórico:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

module.exports = {
  createWorkout,
  getWorkouts,
  getWorkoutHistory,
  completeWorkout,
  updateWorkoutDay,
  deleteWorkout,
  updateWorkout,
  deleteWorkoutHistory,
};
