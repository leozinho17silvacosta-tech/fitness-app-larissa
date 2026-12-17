import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Mail, ShieldCheck, Search, ArrowUpRight } from "lucide-react";

interface StudentsTabProps {
  students: any[];
  onRefresh: () => void;
  token: string | null;
}

export default function StudentsTab({ students }: StudentsTabProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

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

  const filteredStudents = students.filter((student) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      student.name?.toLowerCase().includes(q) ||
      student.email?.toLowerCase().includes(q)
    );
  });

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
              <Users size={22} />
            </div>

            <div className="min-w-0">
              <span
                className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.16em] block ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                Base de Alunos
              </span>
              <h3
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Meus Alunos{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Cadastrados
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Visualize todos os alunos vinculados ao seu painel de personal
                trainer.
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

      {/* Container da Lista */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-5 overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
            : "border-emerald-300/85 shadow-[0_12px_32px_rgba(16,185,129,0.12)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <h4
            className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] flex items-center gap-2 truncate ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <Users
              size={18}
              className={
                isDarkMode
                  ? "text-emerald-300 shrink-0"
                  : "text-emerald-700 shrink-0"
              }
            />
            <span className="truncate">
              Lista Geral ({filteredStudents.length})
            </span>
          </h4>

          <div className="relative w-full sm:w-64">
            <Search
              size={14}
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isDarkMode ? "text-emerald-300/75" : "text-emerald-700/75"
              }`}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar aluno..."
              className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none transition-all ${
                isDarkMode
                  ? "bg-black/50 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
                  : "bg-white/90 border-emerald-300/90 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
              }`}
            />
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div
            className={`text-center py-12 px-4 rounded-2xl border border-dashed space-y-3 ${
              isDarkMode
                ? "bg-black/35 border-emerald-900/75 text-zinc-400"
                : "bg-white/75 border-emerald-300/90 text-[#3a5246]"
            }`}
          >
            <Users
              size={36}
              className={`mx-auto ${
                isDarkMode ? "text-emerald-400/50" : "text-emerald-700/50"
              }`}
            />
            <p className="font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider">
              {students.length === 0
                ? "Nenhum aluno encontrado na base de dados."
                : "Nenhum aluno corresponde à busca."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => navigate(`/admin/student-profile/${student.id}`)}
                className={`w-full text-left p-4 sm:p-5 border rounded-2xl flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer group ${
                  isDarkMode
                    ? "bg-black/45 border-emerald-950/90 hover:border-emerald-400/60 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                    : "bg-white/90 border-emerald-200/90 hover:border-emerald-500 shadow-xs hover:shadow-md"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-11 h-11 rounded-full font-['Orbitron',sans-serif] font-extrabold flex items-center justify-center text-sm border overflow-hidden shrink-0 ${
                      isDarkMode
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/35"
                        : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                    }`}
                  >
                    {student.avatar_url ? (
                      <img
                        src={student.avatar_url}
                        alt={student.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>
                        {student.name
                          ? student.name.charAt(0).toUpperCase()
                          : "A"}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <strong
                      className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold block truncate transition-colors ${
                        isDarkMode
                          ? "text-white group-hover:text-emerald-300"
                          : "text-[#0a1912] group-hover:text-emerald-700"
                      }`}
                    >
                      {student.name}
                    </strong>
                    <span
                      className={`text-xs font-mono flex items-center gap-1.5 mt-0.5 truncate ${
                        isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                      }`}
                    >
                      <Mail size={12} className="shrink-0" />
                      <span className="truncate">{student.email}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-['Orbitron',sans-serif] text-[9px] sm:text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                      isDarkMode
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                        : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                    }`}
                  >
                    <ShieldCheck size={12} />
                    <span>Ativo</span>
                  </span>

                  <ArrowUpRight
                    size={16}
                    className={`transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isDarkMode
                        ? "text-zinc-400 group-hover:text-emerald-300"
                        : "text-[#3a5246] group-hover:text-emerald-700"
                    }`}
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
