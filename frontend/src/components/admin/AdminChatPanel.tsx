import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  Send,
  User,
  Trash2,
  AlertTriangle,
  Image as ImageIcon,
  X,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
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
  studentAvatar?: string | null;
}

export default function AdminChatPanel({
  studentId,
  studentName,
  studentAvatar: initialStudentAvatar = null,
}: AdminChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [studentAvatar, setStudentAvatar] = useState<string | null>(
    initialStudentAvatar || null,
  );

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState<string>("");

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const socketRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  const userStored =
    localStorage.getItem("user") || localStorage.getItem("@FitnessApp:user");
  const parsedUser = userStored ? JSON.parse(userStored) : null;
  const currentAdminId = parsedUser?.id || 1;

  useEffect(() => {
    setStudentAvatar(initialStudentAvatar || null);
  }, [studentId, initialStudentAvatar]);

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isImageModalOpen) {
          setIsImageModalOpen(false);
        } else if (isConfirmOpen && !isClearing) {
          setIsConfirmOpen(false);
        }
      }
    };

    if (isImageModalOpen || isConfirmOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isImageModalOpen, isConfirmOpen, isClearing]);

  useEffect(() => {
    if (!currentAdminId || !studentId) return;

    const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
    socketRef.current = io(SOCKET_URL);

    socketRef.current.emit("join_room", currentAdminId);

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
      socketRef.current?.disconnect();
    };
  }, [currentAdminId, studentId]);

  useEffect(() => {
    if (!studentId || !currentAdminId) return;

    const fetchData = async () => {
      try {
        const historyRes = await api.get(
          `/api/chat/history/${studentId}?adminId=${currentAdminId}&type=admin`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          },
        );
        setMessages(Array.isArray(historyRes.data) ? historyRes.data : []);

        const userRes = await api.get(`/api/users/${studentId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const userPayload = userRes.data?.user || userRes.data;
        const resolvedAvatar =
          userPayload?.avatar_url ||
          userPayload?.avatar ||
          userPayload?.photo_url ||
          userPayload?.profile_photo ||
          null;

        if (resolvedAvatar) {
          setStudentAvatar(resolvedAvatar);
        }
      } catch (err) {
        console.error("Erro ao carregar dados do chat:", err);
      }
    };

    fetchData();
  }, [studentId, token, currentAdminId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
        `/api/chat/history/clear/${studentId}?adminId=${currentAdminId}`,
        { requesterType: "admin" },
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

  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  return (
    <div
      style={panelShellStyle}
      className={`flex flex-col h-full border rounded-2xl sm:rounded-3xl overflow-hidden relative w-full backdrop-blur-xl transition-all duration-300 ${
        isDarkMode
          ? "border-emerald-500/35 shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
          : "border-emerald-300/85 shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-20" />

      {/* Modal de Confirmação para Limpar Conversa */}
      {isConfirmOpen && (
        <div className="absolute inset-0 bg-black/70 z-30 flex items-center justify-center p-4 backdrop-blur-md">
          <div
            style={{
              background:
                "linear-gradient(155deg, #241618 0%, #141011 52%, #080908 100%)",
            }}
            className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-rose-500/40 w-full max-w-xs sm:max-w-sm text-center space-y-4 overflow-hidden"
          >
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

            <div className="w-12 h-12 bg-rose-500/15 border border-rose-400/35 text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
              <AlertTriangle size={22} />
            </div>

            <div>
              <h4 className="font-['Orbitron',sans-serif] font-extrabold text-white text-xs sm:text-sm uppercase tracking-wider">
                Limpar Conversa?
              </h4>
              <p className="text-[11px] sm:text-xs text-zinc-300 mt-1.5 leading-relaxed">
                Isso apagará o histórico apenas para você. O aluno continuará
                visualizando as mensagens dele.
              </p>
            </div>

            <div className="flex gap-2.5 pt-1">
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

      {/* Modal de Zoom de Imagem */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 bg-black/85 z-[9999] flex items-center justify-center p-4 backdrop-blur-md"
          onClick={() => setIsImageModalOpen(false)}
        >
          <button
            type="button"
            aria-label="Fechar imagem"
            className="absolute top-4 right-4 text-white bg-black/60 border border-emerald-500/35 p-2.5 rounded-xl hover:bg-black/85 transition-colors cursor-pointer"
            onClick={() => setIsImageModalOpen(false)}
          >
            <X size={20} />
          </button>
          <img
            src={modalImageSrc}
            alt="Zoom da imagem"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] object-contain rounded-2xl shadow-2xl border border-emerald-500/25"
          />
        </div>
      )}

      {/* Header do Chat */}
      <div
        className={`p-3 sm:p-4 border-b flex items-center justify-between shrink-0 ${
          isDarkMode
            ? "bg-emerald-950/65 border-emerald-900/80"
            : "bg-white/75 border-emerald-200/90"
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
          <div
            className={`w-10 h-10 rounded-full overflow-hidden font-['Orbitron',sans-serif] flex items-center justify-center font-bold text-xs shrink-0 border ${
              isDarkMode
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            {studentAvatar ? (
              <img
                src={studentAvatar}
                alt={studentName}
                onError={() => setStudentAvatar(null)}
                className="w-full h-full object-cover"
              />
            ) : studentName ? (
              <span>{getInitials(studentName)}</span>
            ) : (
              <User size={18} />
            )}
          </div>

          <div className="min-w-0">
            <h3
              className={`font-['Orbitron',sans-serif] font-extrabold text-xs sm:text-sm uppercase tracking-wider truncate ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {studentName}
            </h3>
            <span
              className={`text-[10px] sm:text-xs font-mono flex items-center gap-1.5 font-bold truncate mt-0.5 ${
                isDarkMode ? "text-emerald-300" : "text-emerald-700"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>Chat ativo</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsConfirmOpen(true)}
          title="Limpar Conversa"
          aria-label="Limpar Conversa"
          className={`p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
            isDarkMode
              ? "bg-black/45 border-emerald-900/75 text-zinc-400 hover:text-rose-400 hover:border-rose-500/50"
              : "bg-white/90 border-emerald-200 text-[#3a5246] hover:text-rose-600 hover:border-rose-300"
          }`}
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Lista de Mensagens */}
      <div
        className={`flex-1 p-3 sm:p-4 overflow-y-auto space-y-2.5 min-h-0 ${
          isDarkMode ? "bg-black/35" : "bg-white/55"
        }`}
      >
        {messages.length === 0 ? (
          <div
            className={`h-full flex items-center justify-center text-xs font-mono text-center px-4 ${
              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
            }`}
          >
            Nenhuma mensagem com este aluno ainda. Envie a primeira!
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = String(msg.sender_id) === String(currentAdminId);

            return (
              <div
                key={msg.id ?? index}
                className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[72%] p-2.5 sm:p-3 rounded-2xl text-xs sm:text-sm break-words shadow-xs ${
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
                      className="rounded-xl max-h-48 object-cover mt-1.5 w-full cursor-pointer hover:opacity-95 transition-opacity border border-white/10"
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

      {/* Formulário de Envio */}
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
            <ImageIcon size={17} />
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
          placeholder="Digite sua resposta..."
          className={`flex-1 min-w-0 border rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none transition-all ${
            isDarkMode
              ? "bg-black/55 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
              : "bg-white border-emerald-300/90 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
          }`}
        />

        <button
          type="submit"
          aria-label="Enviar mensagem"
          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3.5 py-2 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
