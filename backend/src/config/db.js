const { Pool } = require("pg");
require("dotenv").config();

if (!process.env.DATABASE_URL) {
  console.error("ERRO CRÍTICO: A variável DATABASE_URL não está definida!");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Função para garantir que as colunas de perfil existam na tabela users
const ensureProfileColumns = async () => {
  try {
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS bio TEXT,
      ADD COLUMN IF NOT EXISTS hobbies TEXT,
      ADD COLUMN IF NOT EXISTS avatar_url TEXT,
      ADD COLUMN IF NOT EXISTS banner_url TEXT,
      ADD COLUMN IF NOT EXISTS nickname VARCHAR(50),
      ADD COLUMN IF NOT EXISTS goal VARCHAR(100);
    `);
    console.log("Colunas de perfil com banner verificadas com sucesso!");
  } catch (error) {
    console.error("Erro ao garantir colunas de perfil:", error);
  }
};

// Executa a função assim que o módulo é carregado/conectado
ensureProfileColumns();

const ensureWorkoutsTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS workouts (
        id SERIAL PRIMARY KEY,
        student_id TEXT NOT NULL,
        day VARCHAR(50) NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE
      );
    `);

    // Caso a tabela já exista sem a coluna day, garante que ela será adicionada
    await pool.query(`
      ALTER TABLE workouts 
      ADD COLUMN IF NOT EXISTS day VARCHAR(50);
    `);

    console.log("Tabela workouts e coluna day verificadas com sucesso!");
  } catch (error) {
    console.error("Erro ao garantir tabela workouts:", error);
  }
};

// Chame a função logo abaixo da ensureProfileColumns()
ensureWorkoutsTable();

module.exports = {
  query: (text, params) => pool.query(text, params),
};
