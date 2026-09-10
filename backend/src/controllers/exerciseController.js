import db from "../config/db.js";

export const searchExercise = async (req, res) => {
  const exerciseName = req.query.name;

  if (!exerciseName) {
    return res.status(400).json({ error: 'O parâmetro "name" é obrigatório.' });
  }

  try {
    // Procura nos JSONs de exercícios salvos na tabela workouts
    const query = `
      SELECT elem ->> 'name' as name,
             elem ->> 'description' as description,
             elem ->> 'instructions' as instructions
      FROM workouts,
      jsonb_array_elements(exercises) AS elem
      WHERE elem ->> 'name' ILIKE $1
      LIMIT 1
    `;
    const values = [`%${exerciseName}%`];

    const result = await db.query(query, values);
    const exercise = result.rows.length > 0 ? result.rows[0] : null;

    if (!exercise) {
      // Retorno padrão caso não ache no banco, para não quebrar o modal
      return res.json({
        name: exerciseName,
        description: "Instruções não cadastradas para este exercício.",
      });
    }

    return res.json(exercise);
  } catch (error) {
    console.error("Erro no servidor ao buscar exercício:", error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};
