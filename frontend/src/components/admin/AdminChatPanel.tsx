import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  Send,
  User,
  Trash2,
  AlertTriangle,
  Image as ImageIcon,
  Video,
  X,
} from "lucide-react";
import api from "../../services/api";

interface Message {
  id?: number | string;
  sender_id: string | number;
  receiver_id: string | number;
  content?: string;
  media_url?: string | null;
  media_type?: string | null;
}

interface AdminChatPanelProps {
  studentId: string | number;
  studentName: string;
}

export default function AdminChatPanel({
  studentId,
  studentName,
}: AdminChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [studentAvatar, setStudentAvatar] = useState<string | null>(null);

  // Estados para modal de zoom de imagem
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState<string>("");

  const socketRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  const userStored =
    localStorage.getItem("user") || localStorage.getItem("@FitnessApp:user");
  const parsedUser = userStored ? JSON.parse(userStored) : null;
  const currentAdminId = parsedUser?.id || 1;

  // 1. Conexão Socket.io e Entrada na Sala do Aluno
  useEffect(() => {
    const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
    socketRef.current = io(SOCKET_URL);

    if (currentAdminId) {
      socketRef.current.emit("join_room", currentAdminId);
    }

    socketRef.current.on("receive_message", (data: Message) => {
      setMessages((prev) => {
        const belongsToCurrentChat =
          String(data.sender_id) === String(studentId) ||
          String(data.receiver_id) === String(studentId);

        if (!belongsToCurrentChat) return prev;

        const exists = prev.some(
          (msg) =>
            (msg.id && data.id && msg.id === data.id) ||
            (msg.content === data.content &&
              msg.media_url === data.media_url &&
              String(msg.sender_id) === String(data.sender_id) &&
              String(msg.receiver_id) === String(data.receiver_id)),
        );
        if (exists) return prev;
        return [...prev, data];
      });
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [currentAdminId, studentId]);

  // 2. Buscar Histórico e Avatar do Aluno
  useEffect(() => {
    if (!studentId || !currentAdminId) return;

    const fetchData = async () => {
      try {
        const historyRes = await api.get(
          `/api/chat/history/${studentId}?adminId=${currentAdminId}&type=admin`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setMessages(historyRes.data);

        const userRes = await api.get(`/api/users/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStudentAvatar(
          userRes.data?.avatar || userRes.data?.photo_url || null,
        );
      } catch (err) {
        console.error("Erro ao carregar dados do chat:", err);
      }
    };

    fetchData();
  }, [studentId, token, currentAdminId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Função centralizada de envio (texto ou mídia)
  const sendMessage = (
    mediaUrl: string | null = null,
    mediaType: string | null = null,
  ) => {
    if (!inputMessage.trim() && !mediaUrl) return;

    const msgData: Message = {
      sender_id: Number(currentAdminId),
      receiver_id: Number(studentId),
      content: inputMessage.trim() ? inputMessage.trim() : "",
      media_url: mediaUrl,
      media_type: mediaType,
    };

    socketRef.current?.emit("send_message", msgData);
    setMessages((prev) => [...prev, msgData]);
    setInputMessage("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  // Upload integrado com o mesmo backend do FloatingChat
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("media", file);

    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const mediaType = file.type.startsWith("image") ? "image" : "video";
      sendMessage(response.data.url, mediaType);
    } catch (err) {
      console.error("Erro ao enviar mídia:", err);
      alert("Não foi possível enviar o arquivo.");
    }
  };

  const handleClearHistory = async () => {
    try {
      await api.patch(
        `/api/chat/history/clear/${studentId}?adminId=${currentAdminId}`,
        { requesterType: "admin" },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setMessages([]);
      setIsConfirmOpen(false);
    } catch (err) {
      console.error("Erro ao limpar histórico:", err);
      alert("Não foi possível limpar o histórico.");
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col h-full bg-surface border border-edge rounded-3xl overflow-hidden relative w-full">
      {/* Modal de Confirmação */}
      {isConfirmOpen && (
        <div className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl p-5 shadow-2xl border border-gray-100 w-full max-w-xs text-center space-y-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-800 text-base">
                Limpar Conversa?
              </h4>
              <p className="text-xs text-gray-500 mt-1">
                Isso apagará o histórico apenas para você. O aluno continuará
                visualizando as mensagens dele.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Sim, limpar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Zoom de Imagem */}
      {isImageModalOpen && (
        <div
          className="absolute inset-0 bg-black/80 z-30 flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsImageModalOpen(false)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 text-white bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors cursor-pointer"
            onClick={() => setIsImageModalOpen(false)}
          >
            <X size={20} />
          </button>
          <img
            src={modalImageSrc}
            alt="Zoom da imagem"
            className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}

      {/* Header do Chat */}
      <div className="p-3 sm:p-4 border-b border-edge bg-surface-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-brand/20 text-brand flex items-center justify-center font-bold text-xs shrink-0 border border-edge">
            {studentAvatar ? (
              <img
                src={studentAvatar}
                alt={studentName}
                className="w-full h-full object-cover"
              />
            ) : studentName ? (
              <span>{getInitials(studentName)}</span>
            ) : (
              <User size={18} />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-xs sm:text-sm text-fg-primary truncate">
              {studentName}
            </h3>
            <span className="text-[10px] sm:text-xs text-brand flex items-center gap-1 font-medium truncate">
              <span className="w-2 h-2 rounded-full bg-brand animate-pulse shrink-0"></span>{" "}
              Online
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsConfirmOpen(true)}
          title="Limpar Conversa"
          className="text-fg-muted hover:text-red-500 p-2 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Lista de Mensagens */}
      <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3 bg-surface/50 min-h-0">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-fg-muted text-xs text-center px-4">
            Nenhuma mensagem com este aluno ainda. Envie a primeira!
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = String(msg.sender_id) === String(currentAdminId);

            return (
              <div
                key={index}
                className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[70%] p-3 rounded-2xl text-xs sm:text-sm break-words ${
                    isMe
                      ? "bg-brand text-white rounded-br-none shadow-md"
                      : "bg-surface-2 text-fg-primary border border-edge rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.content && <p className="mb-1">{msg.content}</p>}

                  {msg.media_url && msg.media_type === "image" && (
                    <img
                      src={msg.media_url}
                      alt="Mídia"
                      className="rounded-xl max-h-48 object-cover mt-1.5 w-full cursor-pointer hover:opacity-95 transition-opacity"
                      onClick={() => {
                        setModalImageSrc(msg.media_url!);
                        setIsImageModalOpen(true);
                      }}
                    />
                  )}

                  {msg.media_url && msg.media_type === "video" && (
                    <video
                      src={msg.media_url}
                      controls
                      className="rounded-xl max-h-48 mt-1.5 w-full"
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Formulário de Envio igual ao FloatingChat */}
      <form
        onSubmit={handleFormSubmit}
        className="p-2.5 sm:p-3 bg-surface-2 border-t border-edge flex items-center gap-2 shrink-0"
      >
        <label className="cursor-pointer text-fg-muted hover:text-brand transition-colors p-1 shrink-0">
          <ImageIcon size={20} />
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Digite sua resposta..."
          className="flex-1 bg-surface border border-edge rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-brand text-fg-primary min-w-0"
        />

        <button
          type="submit"
          className="bg-brand hover:opacity-90 text-white px-3.5 py-2 rounded-xl flex items-center justify-center transition-opacity cursor-pointer shrink-0 shadow-sm"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
