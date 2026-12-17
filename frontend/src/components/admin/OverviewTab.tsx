import { useState, useEffect } from "react";
import {
  Users,
  Dumbbell,
  PlusCircle,
  MessageSquare,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";

interface OverviewTabProps {
  students: any[];
  setActiveTab: (tab: string) => void;
}

export default function OverviewTab({
  students,
  setActiveTab,
}: OverviewTabProps) {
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

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const quickActions = [
    {
      tab: "workouts",
      title: "Montar Novo Treino",
      description: "Atribua exercícios e séries",
      icon: PlusCircle,
    },
    {
      tab: "routines",
      title: "Criar Rotina",
      description: "Planejamento semanal",
      icon: Dumbbell,
    },
    {
      tab: "messages",
      title: "Chat com Alunos",
      description: "Responda dúvidas ao vivo",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-6 w-full overflow-x-hidden px-0.5 sm:px-0">
      {/* Header da Seção */}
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
              <LayoutDashboard size={22} />
            </div>

            <div className="min-w-0">
              <h3
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Visão{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Geral
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Acompanhe seus alunos cadastrados, gerencie treinos e converse
                em tempo real.
              </p>
            </div>
          </div>

          <span
            className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full border self-start sm:self-center shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            Admin
          </span>
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl flex items-center gap-4 overflow-hidden transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 hover:border-emerald-400/45 shadow-[0_12px_30px_rgba(0,0,0,0.42)]"
              : "border-emerald-300/85 hover:border-emerald-500/70 shadow-[0_10px_26px_rgba(16,185,129,0.11)]"
          }`}
        >
          <div
            className={`p-3 sm:p-3.5 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <Users size={24} />
          </div>
          <div className="min-w-0">
            <span
              className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.12em] block truncate ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Total de Alunos
            </span>
            <h4
              className={`font-mono text-2xl sm:text-3xl font-extrabold mt-0.5 truncate ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {students.length}
            </h4>
          </div>
        </div>

        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl flex items-center gap-4 overflow-hidden transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 hover:border-teal-400/45 shadow-[0_12px_30px_rgba(0,0,0,0.42)]"
              : "border-emerald-300/85 hover:border-teal-500/70 shadow-[0_10px_26px_rgba(16,185,129,0.11)]"
          }`}
        >
          <div
            className={`p-3 sm:p-3.5 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-teal-500/15 border-teal-400/30 text-teal-300"
                : "bg-teal-500/15 border-teal-500/35 text-teal-700"
            }`}
          >
            <Dumbbell size={24} />
          </div>
          <div className="min-w-0">
            <span
              className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.12em] block truncate ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Gestão de Treinos
            </span>
            <p
              className={`text-xs sm:text-sm font-semibold mt-1 truncate ${
                isDarkMode ? "text-emerald-200" : "text-[#0a1912]"
              }`}
            >
              Montagem, rotinas e acompanhamento
            </p>
          </div>
        </div>
      </div>

      {/* Atalhos Rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.tab}
              type="button"
              onClick={() => setActiveTab(action.tab)}
              style={panelShellStyle}
              className={`relative text-left p-4 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-xl transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 group overflow-hidden ${
                isDarkMode
                  ? "border-emerald-900/75 hover:border-emerald-400/55 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                  : "border-emerald-300/85 hover:border-emerald-500/80 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`p-3 rounded-2xl border shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isDarkMode
                      ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                      : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
                  }`}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <h5
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.03em] truncate ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    {action.title}
                  </h5>
                  <p
                    className={`text-xs mt-0.5 truncate ${
                      isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                    }`}
                  >
                    {action.description}
                  </p>
                </div>
              </div>

              <ArrowRight
                size={18}
                className={`shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
                  isDarkMode
                    ? "text-zinc-400 group-hover:text-emerald-300"
                    : "text-[#3a5246] group-hover:text-emerald-700"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Lista Recente de Alunos */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-4 overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_14px_36px_rgba(0,0,0,0.42)]"
            : "border-emerald-300/85 shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

        <div
          className={`flex justify-between items-center gap-2 pb-3 border-b ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <h4
            className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] flex items-center gap-2 truncate ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <Users
              size={17}
              className={
                isDarkMode
                  ? "text-emerald-300 shrink-0"
                  : "text-emerald-700 shrink-0"
              }
            />
            <span className="truncate">Alunos Cadastrados Recentemente</span>
          </h4>

          <button
            type="button"
            onClick={() => setActiveTab("students")}
            className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider hover:underline cursor-pointer shrink-0 ${
              isDarkMode ? "text-emerald-300" : "text-emerald-700"
            }`}
          >
            Ver todos
          </button>
        </div>

        {students.length === 0 ? (
          <div
            className={`border border-dashed p-6 rounded-2xl text-center ${
              isDarkMode
                ? "bg-black/35 border-emerald-900/75 text-zinc-400"
                : "bg-white/75 border-emerald-300/90 text-[#3a5246]"
            }`}
          >
            <p className="font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider">
              Nenhum aluno cadastrado no momento.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {students.slice(0, 5).map((student) => (
              <div
                key={student.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  isDarkMode
                    ? "bg-black/45 border-emerald-950/90 hover:border-emerald-500/45"
                    : "bg-white/90 border-emerald-200/90 hover:border-emerald-400"
                }`}
              >
                <div className="min-w-0">
                  <strong
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold block truncate ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    {student.name}
                  </strong>
                  <span
                    className={`text-[11px] sm:text-xs font-mono block truncate mt-0.5 ${
                      isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                    }`}
                  >
                    {student.email}
                  </span>
                </div>

                <span
                  className={`font-['Orbitron',sans-serif] text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0 ${
                    isDarkMode
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                      : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                  }`}
                >
                  Ativo
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
