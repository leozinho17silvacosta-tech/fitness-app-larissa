import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  MessageSquare,
  X,
  Send,
  Trash2,
  AlertTriangle,
  Image,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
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
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const socketRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsDarkMode(root.classList.contains("dark"));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!currentUserId) return;
      try {
        const response = await api.get(
          `/api/chat/history/${currentUserId}?adminId=${adminId}&type=user`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          },
        );
        setMessages(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error("Erro ao carregar histórico do chat:", err);
      }
    };

    fetchHistory();
  }, [currentUserId, token, adminId]);

  useEffect(() => {
    if (!currentUserId) return;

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
      socketRef.current?.disconnect();
    };
  }, [currentUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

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

    socketRef.current?.emit("send_message", msgData);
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

    setIsUploadingMedia(true);
    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "multipart/form-data",
        },
      });

      const mediaType = file.type.startsWith("image") ? "image" : "video";
      sendMessage(response.data.url, mediaType);
      toast.success("Mídia enviada!");
    } catch (err) {
      console.error("Erro ao enviar mídia:", err);
      toast.error("Não foi possível enviar o arquivo.");
    } finally {
      setIsUploadingMedia(false);
      e.target.value = "";
    }
  };

  const handleClearHistory = async () => {
    if (isClearing) return;
    setIsClearing(true);
    try {
      await api.patch(
        `/api/chat/history/clear/${currentUserId}?adminId=${adminId}`,
        { requesterType: "user" },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        },
      );
      setMessages([]);
      setIsConfirmOpen(false);
      toast.success("Conversa limpa para você.");
    } catch (err) {
      console.error("Erro ao limpar histórico:", err);
      toast.error("Não foi possível limpar o histórico.");
    } finally {
      setIsClearing(false);
    }
  };

  const chatShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {/* Botão Flutuante */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Abrir chat com o treinador"
        className={`bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white p-4 rounded-full border border-emerald-400/45 shadow-[0_12px_32px_rgba(16,185,129,0.38)] flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer active:scale-95 ${
          isOpen
            ? "rotate-90 scale-0 opacity-0 pointer-events-none absolute"
            : "rotate-0 scale-100 opacity-100"
        }`}
      >
        <MessageSquare size={22} />
      </button>

      {/* Janela do Chat */}
      <div
        style={chatShellStyle}
        className={`absolute bottom-0 right-0 w-[315px] h-[420px] sm:w-96 sm:h-[470px] rounded-2xl sm:rounded-3xl border backdrop-blur-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out origin-bottom-right z-50 ${
          isDarkMode
            ? "border-emerald-500/40 shadow-[0_22px_60px_rgba(0,0,0,0.75)]"
            : "border-emerald-400/85 shadow-[0_20px_50px_rgba(16,185,129,0.22)]"
        } ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-6 pointer-events-none"
        }`}
      >
        {/* Linha de Energia Superior */}
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-30" />

        {/* Modal de Confirmação para Limpar Conversa */}
        {isConfirmOpen && (
          <div className="absolute inset-0 bg-black/70 z-20 flex items-center justify-center p-4 backdrop-blur-md">
            <div
              style={{
                background:
                  "linear-gradient(155deg, #241618 0%, #141011 52%, #080908 100%)",
              }}
              className="relative rounded-2xl p-5 shadow-2xl border border-rose-500/40 w-full max-w-xs text-center space-y-4 overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

              <div className="w-12 h-12 bg-rose-500/15 border border-rose-400/35 text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
                <AlertTriangle size={22} />
              </div>

              <div>
                <h4 className="font-['Orbitron',sans-serif] font-extrabold text-white text-xs sm:text-sm uppercase tracking-wider">
                  Limpar Conversa?
                </h4>
                <p className="text-[11px] text-zinc-300 mt-1.5 leading-relaxed">
                  Isso apagará o histórico apenas para você. O treinador
                  continuará com as mensagens dele.
                </p>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => setIsConfirmOpen(false)}
                  className="flex-1 bg-black/55 hover:bg-black/75 border border-zinc-700 text-zinc-200 py-2.5 rounded-xl font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={handleClearHistory}
                  className="flex-1 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white py-2.5 rounded-xl font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-60"
                >
                  {isClearing ? "Limpando..." : "Sim, limpar"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cabeçalho do Chat */}
        <div
          className={`px-4 py-3.5 flex justify-between items-center shrink-0 border-b ${
            isDarkMode
              ? "bg-emerald-950/75 border-emerald-800/70 text-white"
              : "bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 border-emerald-600/40 text-white"
          }`}
        >
          <div className="min-w-0">
            <h3 className="font-['Orbitron',sans-serif] font-extrabold flex items-center gap-2 text-xs sm:text-sm uppercase tracking-wider truncate">
              <MessageSquare size={15} className="text-emerald-300 shrink-0" />
              <span>Chat Treinador</span>
            </h3>
            <span className="text-[10px] font-mono text-emerald-200/85 block">
              Canal direto do aluno
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsConfirmOpen(true)}
              title="Limpar Conversa"
              aria-label="Limpar Conversa"
              className="p-1.5 rounded-xl bg-black/25 hover:bg-rose-600/80 text-emerald-100 hover:text-white transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Fechar chat"
              aria-label="Fechar chat"
              className="p-1.5 rounded-xl bg-black/25 hover:bg-black/45 text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Corpo das Mensagens */}
        <div
          className={`flex-1 p-3 sm:p-4 overflow-y-auto space-y-2.5 ${
            isDarkMode ? "bg-black/35" : "bg-white/55"
          }`}
        >
          {messages.length === 0 ? (
            <div
              className={`h-full flex items-center justify-center text-xs font-mono text-center px-4 ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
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
                    className={`max-w-[85%] sm:max-w-[78%] p-2.5 sm:p-3 rounded-2xl text-xs sm:text-sm break-words shadow-xs ${
                      isMe
                        ? "bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-br-xs border border-emerald-400/35"
                        : isDarkMode
                          ? "bg-[#141f18] text-zinc-100 border border-emerald-900/80 rounded-bl-xs"
                          : "bg-white text-[#0a1912] border border-emerald-200/90 rounded-bl-xs"
                    }`}
                  >
                    {msg.content && (
                      <p className="leading-relaxed">{msg.content}</p>
                    )}
                    {msg.media_url && msg.media_type === "image" && (
                      <img
                        src={msg.media_url}
                        alt="Mídia"
                        className="rounded-xl max-h-48 object-cover mt-1.5 w-full border border-white/10"
                      />
                    )}
                    {msg.media_url && msg.media_type === "video" && (
                      <video
                        src={msg.media_url}
                        controls
                        className="rounded-xl max-h-48 mt-1.5 w-full border border-white/10"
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
          className={`p-2.5 sm:p-3 border-t flex items-center gap-2 shrink-0 ${
            isDarkMode
              ? "bg-[#0c130e]/95 border-emerald-900/80"
              : "bg-white/95 border-emerald-200/90"
          }`}
        >
          <label
            title="Enviar foto ou vídeo"
            className={`cursor-pointer p-2 rounded-xl border transition-colors shrink-0 ${
              isDarkMode
                ? "bg-black/45 border-emerald-900/80 text-zinc-300 hover:text-emerald-300 hover:border-emerald-400"
                : "bg-emerald-50/80 border-emerald-200 text-[#3a5246] hover:text-emerald-700 hover:border-emerald-500"
            }`}
          >
            {isUploadingMedia ? (
              <Loader2 size={17} className="animate-spin text-emerald-400" />
            ) : (
              <Image size={17} />
            )}
            <input
              type="file"
              accept="image/*,video/*"
              disabled={isUploadingMedia}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            className={`flex-1 min-w-0 border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none transition-all ${
              isDarkMode
                ? "bg-black/55 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
                : "bg-white border-emerald-300/90 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
            }`}
          />

          <button
            type="submit"
            aria-label="Enviar mensagem"
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3 py-2 rounded-xl flex items-center justify-center cursor-pointer shrink-0 transition-all active:scale-95 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
