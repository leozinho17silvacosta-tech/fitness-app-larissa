import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import api from "../services/api";
import { Image, Video, Send } from "lucide-react";
import MobileNav from "../components/MobileNav";
import toast from "react-hot-toast";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const socket = io(SOCKET_URL);

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [students, setStudents] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user.id) {
      socket.emit("join_room", user.id);
    }

    if (user.role === "admin") {
      api
        .get("/api/auth/students", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setStudents(res.data))
        .catch((err) => {
          console.error("Erro ao carregar alunos:", err);
          toast.error("Erro ao carregar lista de alunos.");
        });
    } else {
      // Se for aluno, o destinatário principal é a admin (ID 1)
      setReceiverId(1);
    }

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("receive_message");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (mediaUrl = null, mediaType = null) => {
    if (!content.trim() && !mediaUrl) return;
    if (!receiverId) {
      toast.error("Selecione um destinatário para enviar a mensagem.");
      return;
    }

    const messageData = {
      sender_id: user.id,
      receiver_id: Number(receiverId),
      content,
      media_url: mediaUrl,
      media_type: mediaType,
    };

    socket.emit("send_message", messageData);
    setMessages((prev) => [...prev, messageData]);
    setContent("");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!receiverId) {
      toast.error("Selecione um destinatário antes de enviar mídia.");
      return;
    }

    const formData = new FormData();
    formData.append("media", file);

    const uploadToast = toast.loading("Enviando arquivo...");
    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const mediaType = file.type.startsWith("image") ? "image" : "video";
      toast.dismiss(uploadToast);
      toast.success("Mídia enviada com sucesso!");
      sendMessage(response.data.url, mediaType);
    } catch (err) {
      console.error("Erro ao enviar mídia:", err);
      toast.dismiss(uploadToast);
      toast.error("Não foi possível enviar a mídia.");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-surface pb-16 md:pb-0 overflow-x-hidden">
      <header className="bg-surface border-b border-edge p-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-black text-fg-primary">Chat ao Vivo</h1>
        {user.role === "admin" && (
          <select
            value={receiverId}
            onChange={(e) => setReceiverId(e.target.value)}
            className="p-2 bg-surface-2 border border-edge rounded-xl text-xs sm:text-sm text-fg-primary focus:border-brand focus:outline-none"
          >
            <option value="">Conversar com qual aluno?</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender_id === user.id ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs md:max-w-md p-3 rounded-2xl shadow-sm text-xs sm:text-sm ${
                msg.sender_id === user.id
                  ? "bg-brand text-white rounded-br-xs"
                  : "bg-surface-2 text-fg-primary border border-edge rounded-bl-xs"
              }`}
            >
              {msg.content && <p className="mb-1 break-words">{msg.content}</p>}
              {msg.media_url && msg.media_type === "image" && (
                <img
                  src={msg.media_url}
                  alt="Mídia"
                  className="rounded-xl max-h-48 object-cover mt-2 w-full"
                />
              )}
              {msg.media_url && msg.media_type === "video" && (
                <video
                  src={msg.media_url}
                  controls
                  className="rounded-xl max-h-48 mt-2 w-full"
                />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-surface border-t border-edge flex items-center space-x-2">
        <label className="cursor-pointer text-fg-muted hover:text-brand transition-colors p-2">
          <Image size={22} />
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-1 p-3 bg-surface-2 border border-edge rounded-xl text-xs sm:text-sm text-fg-primary focus:border-brand focus:outline-none"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        <button
          onClick={() => sendMessage()}
          className="bg-brand hover:opacity-90 text-white p-3 rounded-xl transition-all cursor-pointer flex items-center justify-center"
        >
          <Send size={18} />
        </button>
      </div>

      <MobileNav />
    </div>
  );
}
