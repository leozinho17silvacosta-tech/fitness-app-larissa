import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  MessageSquare,
  X,
  Send,
  Trash2,
  AlertTriangle,
  Image,
  Video,
} from "lucide-react";
import api from "../services/api";

interface Message {
  sender_id: string | number;
  receiver_id: string | number;
  content?: string;
  media_url?: string | null;
  media_type?: string | null;
}

export default function FloatingChat({
  currentUserId,
  adminId = "3",
}: {
  currentUserId: string | number;
  adminId?: string | number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const socketRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  // 1. Buscar histórico informando que o requesterType é 'user' (usando o axios customizado 'api')
  useEffect(() => {
    const fetchHistory = async () => {
      if (!currentUserId) return;
      try {
        const response = await api.get(
          `/api/chat/history/${currentUserId}?adminId=${adminId}&type=user`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setMessages(response.data);
      } catch (err) {
        console.error("Erro ao carregar histórico do chat:", err);
      }
    };

    fetchHistory();
  }, [currentUserId, token, adminId]);

  // 2. Conexão Socket.io usando a URL de produção ou localhost dinamicamente
  useEffect(() => {
    const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
    socketRef.current = io(SOCKET_URL);

    socketRef.current.emit("join_room", currentUserId);

    socketRef.current.on("receive_message", (data: Message) => {
      setMessages((prev) => {
        const exists = prev.some(
          (msg) =>
            msg.content === data.content &&
            msg.media_url === data.media_url &&
            String(msg.sender_id) === String(data.sender_id) &&
            String(msg.receiver_id) === String(data.receiver_id),
        );
        if (exists) return prev;
        return [...prev, data];
      });
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [currentUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (
    mediaUrl: string | null = null,
    mediaType: string | null = null,
  ) => {
    if (!inputMessage.trim() && !mediaUrl) return;

    const msgData: Message = {
      sender_id: Number(currentUserId),
      receiver_id: Number(adminId),
      content: inputMessage.trim() ? inputMessage.trim() : "",
      media_url: mediaUrl,
      media_type: mediaType,
    };

    socketRef.current.emit("send_message", msgData);
    setMessages((prev) => [...prev, msgData]);
    setInputMessage("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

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

  // Função para limpar histórico apenas para o User via modal customizado (usando 'api')
  const handleClearHistory = async () => {
    try {
      await api.patch(
        `/api/chat/history/clear/${currentUserId}?adminId=${adminId}`,
        { requesterType: "user" },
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

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {/* Botão Flutuante com Animação de Entrada */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer ${
          isOpen
            ? "rotate-90 scale-0 opacity-0 pointer-events-none absolute"
            : "rotate-0 scale-100 opacity-100"
        }`}
      >
        <MessageSquare size={24} />
      </button>

      {/* Janela do Chat mais compacta no mobile (w-[310px] h-[400px]) e tamanho normal no desktop (sm:w-96 sm:h-[450px]) */}
      <div
        className={`absolute bottom-0 right-0 w-[310px] h-[400px] sm:w-96 sm:h-[450px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden transition-all duration-300 ease-out origin-bottom-right z-50 ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-6 pointer-events-none"
        }`}
      >
        {/* Modal de Confirmação Customizado Estilizado */}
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
                  İsso apagará o histórico apenas para você. O treinador
                  continuará com as mensagens dele.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsConfirmOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleClearHistory}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Sim, limpar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cabeçalho do Chat */}
        <div className="bg-emerald-700 text-white p-3 sm:p-4 flex justify-between items-center shrink-0 shadow-md">
          <h3 className="font-bold flex items-center gap-2 text-xs sm:text-base">
            💬 Chat com o Treinador
          </h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsConfirmOpen(true)}
              title="Limpar Conversa"
              className="text-emerald-200 hover:text-white cursor-pointer transition-colors"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 cursor-pointer transition-transform hover:scale-110"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Corpo das Mensagens */}
        <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-2.5 bg-gray-50/50">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400 text-xs text-center px-4">
              Nenhuma mensagem no histórico. Envie uma mensagem para iniciar!
            </div>
          ) : (
            messages.map((msg, index) => {
              const isMe = String(msg.sender_id) === String(currentUserId);

              return (
                <div
                  key={index}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-2.5 sm:p-3 rounded-xl text-xs sm:text-sm break-words shadow-xs ${
                      isMe
                        ? "bg-emerald-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                    }`}
                  >
                    {msg.content && <p className="mb-1">{msg.content}</p>}
                    {msg.media_url && msg.media_type === "image" && (
                      <img
                        src={msg.media_url}
                        alt="Mídia"
                        className="rounded-xl max-h-48 object-cover mt-1.5 w-full"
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

        {/* Input de Envio */}
        <form
          onSubmit={handleFormSubmit}
          className="p-2.5 sm:p-3 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0 shadow-inner"
        >
          <label className="cursor-pointer text-gray-400 hover:text-emerald-600 transition-colors p-1 shrink-0">
            <Image size={20} />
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
            placeholder="Digite sua mensagem..."
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-emerald-600 text-gray-800 bg-gray-50/30 transition-all"
          />
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl flex items-center justify-center cursor-pointer shrink-0 transition-transform active:scale-95 shadow-sm"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
