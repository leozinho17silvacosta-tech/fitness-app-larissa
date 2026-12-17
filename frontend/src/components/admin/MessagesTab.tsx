import { useState, useEffect } from "react";
import { MessageSquare, Search, ArrowLeft } from "lucide-react";
import AdminChatPanel from "./AdminChatPanel";

interface Student {
  id: string | number;
  name: string;
  email: string;
  avatar_url?: string | null;
  avatar?: string | null;
  photo_url?: string | null;
}

interface MessagesTabProps {
  students: Student[];
}

function getInitials(name: string) {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

export default function MessagesTab({ students }: MessagesTabProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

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

  const filteredStudents = students.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)
    );
  });

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setMobileShowChat(true);
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  return (
    <div className="space-y-6 w-full overflow-x-hidden px-0.5 sm:px-0">
      {/* Cabeçalho */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`p-2.5 sm:p-3 rounded-2xl border shrink-0 ${
                isDarkMode
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
              }`}
            >
              <MessageSquare size={22} />
            </div>

            <div className="min-w-0">
              <span
                className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.16em] block ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                Central de Atendimento
              </span>
              <h3
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Chat com{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Alunos
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Selecione um aluno para conversar em tempo real e tirar dúvidas.
              </p>
            </div>
          </div>

          <span
            className={`font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border self-start sm:self-center shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            {students.length} {students.length === 1 ? "aluno" : "alunos"}
          </span>
        </div>
      </div>

      {/* Grid Principal do Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-15rem)] min-h-[540px]">
        {/* Coluna Esquerda: Lista de Alunos com Foto */}
        <div
          style={panelShellStyle}
          className={`lg:col-span-4 border rounded-2xl sm:rounded-3xl p-4 flex flex-col h-full overflow-hidden backdrop-blur-xl relative transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 shadow-[0_14px_36px_rgba(0,0,0,0.42)]"
              : "border-emerald-300/85 shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
          } ${mobileShowChat ? "hidden lg:flex" : "flex"}`}
        >
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

          <div className="relative mb-3 shrink-0">
            <Search
              size={15}
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isDarkMode ? "text-emerald-300/75" : "text-emerald-700/75"
              }`}
            />
            <input
              type="text"
              placeholder="Buscar aluno por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full border rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none transition-all ${
                isDarkMode
                  ? "bg-black/50 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
                  : "bg-white/90 border-emerald-300/90 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
              }`}
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
            {filteredStudents.length === 0 ? (
              <p
                className={`text-xs font-mono text-center py-8 ${
                  isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                }`}
              >
                Nenhum aluno encontrado.
              </p>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                const avatarSrc =
                  student.avatar_url || student.avatar || student.photo_url;

                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleSelectStudent(student)}
                    className={`w-full p-3 rounded-2xl cursor-pointer transition-all flex items-center gap-3 border text-left ${
                      isSelected
                        ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.25)]"
                        : isDarkMode
                          ? "bg-black/45 border-emerald-950/90 hover:border-emerald-500/45 text-white"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-500 text-[#0a1912]"
                    }`}
                  >
                    {/* Avatar do Aluno */}
                    <div
                      className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center font-['Orbitron',sans-serif] font-bold text-xs shrink-0 border ${
                        isSelected
                          ? "border-white/50 bg-black/25 text-white"
                          : isDarkMode
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/30"
                            : "bg-emerald-500/15 text-emerald-800 border-emerald-500/30"
                      }`}
                    >
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={student.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{getInitials(student.name)}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <strong className="font-['Orbitron',sans-serif] text-xs font-bold block truncate">
                        {student.name}
                      </strong>
                      <span
                        className={`text-[11px] font-mono block truncate mt-0.5 ${
                          isSelected
                            ? "text-emerald-100"
                            : isDarkMode
                              ? "text-zinc-400"
                              : "text-[#3a5246]"
                        }`}
                      >
                        {student.email}
                      </span>
                    </div>

                    <MessageSquare
                      size={16}
                      className={`shrink-0 ${
                        isSelected
                          ? "text-white"
                          : isDarkMode
                            ? "text-emerald-300/80"
                            : "text-emerald-700/80"
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Coluna Direita: Janela de Chat Ativa */}
        <div
          className={`lg:col-span-8 h-full flex flex-col min-h-0 ${
            !mobileShowChat ? "hidden lg:flex" : "flex"
          }`}
        >
          {selectedStudent ? (
            <div className="h-full flex flex-col relative min-h-0">
              <div className="lg:hidden pb-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className={`flex items-center gap-2 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl border cursor-pointer transition-colors ${
                    isDarkMode
                      ? "bg-emerald-950/75 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950"
                      : "bg-white/90 border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                  }`}
                >
                  <ArrowLeft size={15} />
                  <span>Voltar para a lista de alunos</span>
                </button>
              </div>

              <div className="flex-1 min-h-0 h-full flex flex-col">
                <AdminChatPanel
                  studentId={selectedStudent.id}
                  studentName={selectedStudent.name}
                  studentAvatar={
                    selectedStudent.avatar_url ||
                    selectedStudent.avatar ||
                    selectedStudent.photo_url ||
                    null
                  }
                />
              </div>
            </div>
          ) : (
            <div
              style={panelShellStyle}
              className={`h-full border rounded-2xl sm:rounded-3xl flex flex-col items-center justify-center p-6 text-center backdrop-blur-xl ${
                isDarkMode
                  ? "border-emerald-900/75 text-zinc-300"
                  : "border-emerald-300/85 text-[#3a5246]"
              }`}
            >
              <MessageSquare
                size={38}
                className={`mb-2.5 ${
                  isDarkMode ? "text-emerald-400/60" : "text-emerald-700/60"
                }`}
              />
              <p className="font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-wider text-fg-primary">
                Nenhum aluno selecionado
              </p>
              <p className="text-xs font-mono mt-1 opacity-80">
                Escolha um aluno na lista ao lado para iniciar a conversa.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
