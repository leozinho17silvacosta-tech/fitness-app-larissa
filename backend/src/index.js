const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();

const createTables = require("./config/initDb");
const authRoutes = require("./routes/authRoutes");
const workoutRoutes = require("./routes/workoutRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");
const chatRoutes = require("./routes/chatRoutes");
const adminRoutes = require("./routes/adminRoutes");
const routineRoutes = require("./routes/routineRoutes");
const gamificationRoutes = require("./routes/gamificationRoutes");
const evolutionRoutes = require("./routes/evolutionRoutes");

const { upload } = require("./config/cloudinary");
const db = require("./config/db");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());

createTables();

app.use("/api/auth", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/routines", routineRoutes);
app.use("/api/gamification", gamificationRoutes);
app.use("/api/evolution", evolutionRoutes);

app.use("/api/upload", upload.single("media"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Nenhum arquivo." });
  res.json({ url: req.file.path, type: req.file.mimetype.split("/")[0] });
});

io.on("connection", (socket) => {
  // O usuário entra na sala associada ao ID do usuário/aluno ou admin
  socket.on("join_room", (userId) => {
    const id =
      typeof userId === "object" && userId !== null ? userId.userId : userId;
    if (id !== undefined && id !== null) {
      socket.join(`room_${id}`);
    }
  });

  socket.on("send_message", async (data) => {
    try {
      // 1. Salva no banco de dados e RETORNA a linha inserida com ID e timestamps reais
      const query = `
        INSERT INTO messages (sender_id, receiver_id, content, media_url, media_type) 
        VALUES ($1, $2, $3, $4, $5) 
        RETURNING *;
      `;
      const values = [
        data.sender_id,
        data.receiver_id,
        data.content,
        data.media_url || null,
        data.media_type || null,
      ];

      const result = await db.query(query, values);
      const savedMessage = result.rows[0];

      // 2. Emite o objeto completo salvo no banco para o remetente e para o destinatário
      io.to(`room_${data.sender_id}`).emit("receive_message", savedMessage);
      io.to(`room_${data.receiver_id}`).emit("receive_message", savedMessage);
    } catch (err) {
      console.error("Erro ao processar mensagem no socket:", err);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
