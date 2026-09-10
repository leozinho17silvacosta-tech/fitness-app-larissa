const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function register(req, res) {
  const { name, email, password, phone, experienceLevel } = req.body;

  try {
    if (!password || password.length < 8) {
      return res
        .status(400)
        .json({ error: "A senha deve ter pelo menos 8 caracteres." });
    }

    const userExists = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (userExists.rows.length > 0)
      return res.status(400).json({ error: "E-mail já cadastrado." });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const adminEmail = "vitorialarissa_11@hotmail.com";
    const userRole =
      email.toLowerCase() === adminEmail.toLowerCase() ? "admin" : "student";

    const newUser = await db.query(
      "INSERT INTO users (name, email, password, phone, experience_level, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, phone, experience_level, role",
      [
        name,
        email,
        hashedPassword,
        phone || null,
        experienceLevel || "iniciante",
        userRole,
      ],
    );

    const token = jwt.sign(
      {
        id: newUser.rows[0].id,
        email: newUser.rows[0].email,
        role: newUser.rows[0].role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(201).json({ message: "Sucesso!", token, user: newUser.rows[0] });
  } catch (error) {
    console.error("Erro no registro:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  try {
    const userResult = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (userResult.rows.length === 0)
      return res.status(400).json({ error: "Credenciais inválidas." });

    const user = userResult.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(400).json({ error: "Credenciais inválidas." });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Login ok",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        experience_level: user.experience_level,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function getStudents(req, res) {
  try {
    const students = await db.query(
      "SELECT id, name, email, phone, experience_level, avatar_url FROM users WHERE role = 'student'",
    );
    res.json(students.rows);
  } catch (error) {
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function getStudentById(req, res) {
  try {
    const { id } = req.params;
    const userResult = await db.query(
      "SELECT id, name, email, role, bio, hobbies, avatar_url, banner_url, nickname, goal, phone, experience_level FROM users WHERE id = $1 AND role = 'student'",
      [id],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "Aluno não encontrado." });
    }

    res.json(userResult.rows[0]);
  } catch (error) {
    console.error("Erro ao buscar aluno para o admin:", error);
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function getProfile(req, res) {
  try {
    const userId = req.user.id;
    const userResult = await db.query(
      "SELECT id, name, email, role, bio, hobbies, avatar_url, banner_url, nickname, goal, phone, experience_level FROM users WHERE id = $1",
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    res.json(userResult.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Erro no servidor." });
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    const { bio, hobbies, avatar_url, banner_url, nickname, goal } = req.body;

    const updatedUser = await db.query(
      "UPDATE users SET bio = $1, hobbies = $2, avatar_url = $3, banner_url = $4, nickname = $5, goal = $6 WHERE id = $7 RETURNING id, name, email, role, bio, hobbies, avatar_url, banner_url, nickname, goal, phone, experience_level",
      [
        bio || "",
        hobbies || "",
        avatar_url || "",
        banner_url || "",
        nickname || "",
        goal || "",
        userId,
      ],
    );

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    res.json({
      message: "Perfil atualizado com sucesso!",
      user: updatedUser.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: "Erro no servidor." });
  }
}

module.exports = {
  register,
  login,
  getStudents,
  getStudentById,
  getProfile,
  updateProfile,
};
