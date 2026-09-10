const db = require("./db");

async function createTables() {
  try {
    // 1. Cria a tabela users caso não exista e garante colunas novas
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(30),
        experience_level VARCHAR(30) DEFAULT 'iniciante',
        role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('admin', 'student')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS phone VARCHAR(30),
      ADD COLUMN IF NOT EXISTS experience_level VARCHAR(30) DEFAULT 'iniciante';
    `);

    // 2. Cria a tabela workouts caso não exista
    await db.query(`
      CREATE TABLE IF NOT EXISTS workouts (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(150) NOT NULL,
        description TEXT,
        exercises JSONB NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Cria a tabela messages caso não exista
    await db.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        media_url TEXT,
        media_type VARCHAR(20),
        deleted_by_user BOOLEAN DEFAULT FALSE,
        deleted_by_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Garante que as colunas de soft delete existam caso a tabela messages já tenha sido criada anteriormente
    await db.query(`
      ALTER TABLE messages 
      ADD COLUMN IF NOT EXISTS deleted_by_user BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS deleted_by_admin BOOLEAN DEFAULT FALSE;
    `);

    // 5. Cria a tabela routines caso não exista
    await db.query(`
      CREATE TABLE IF NOT EXISTS routines (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        admin_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Tabelas e colunas verificadas/criadas com sucesso!");
  } catch (error) {
    console.error("Erro ao criar tabelas:", error);
  }
}

module.exports = createTables;
