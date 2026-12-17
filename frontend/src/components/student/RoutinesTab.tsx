import { useState, useEffect } from "react";
import { Calendar, Layers, Sparkles } from "lucide-react";

interface RoutineItem {
  id?: string | number;
  title: string;
  description: string;
  created_at?: string;
}

interface RoutinesTabProps {
  routines?: RoutineItem[];
}

export default function RoutinesTab({ routines = [] }: RoutinesTabProps) {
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

  return (
    <div
      style={{
        background: isDarkMode
          ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
          : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
      }}
      className={`relative p-4 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-5 max-w-full overflow-hidden transition-all duration-300 ${
        isDarkMode
          ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
          : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
      }`}
    >
      {/* Linha de Energia Superior */}
      <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

      {/* Cabeçalho */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="w-full sm:w-auto">
          <h3
            className={`font-['Orbitron',sans-serif] text-base sm:text-xl font-extrabold uppercase tracking-[0.04em] ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            Rotinas e Metas{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
              Semanais
            </span>
          </h3>
          <p
            className={`text-xs sm:text-sm mt-1 leading-relaxed max-w-2xl ${
              isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
            }`}
          >
            Aqui você pode acompanhar as diretrizes de hábitos, descanso e foco
            cadastradas pelo seu personal.
          </p>
        </div>

        <span
          className={`text-[10px] font-mono font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full border flex items-center gap-1.5 self-start sm:self-auto shrink-0 ${
            isDarkMode
              ? "bg-emerald-950/75 text-emerald-300 border-emerald-400/35"
              : "bg-white/90 text-emerald-800 border-emerald-500/40"
          }`}
        >
          <span>Minha Rotina</span>
        </span>
      </div>

      {/* Conteúdo */}
      {!routines || routines.length === 0 ? (
        <div
          className={`relative z-10 border border-dashed p-6 sm:p-10 rounded-2xl text-center space-y-2.5 mt-4 backdrop-blur-sm ${
            isDarkMode
              ? "bg-black/40 border-emerald-900/75"
              : "bg-white/80 border-emerald-300/90"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-xl border flex items-center justify-center mx-auto ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <Layers size={22} />
          </div>
          <p
            className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-wider ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            Nenhuma rotina cadastrada no momento
          </p>
          <p
            className={`text-xs max-w-sm mx-auto leading-relaxed ${
              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
            }`}
          >
            Assim que o administrador atualizar as metas ou rotinas semanais,
            elas aparecerão aqui para você acompanhar.
          </p>
        </div>
      ) : (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 pt-2">
          {routines.map((routine, index) => (
            <div
              key={routine.id || index}
              className={`group/routine relative p-4 sm:p-5 rounded-2xl border backdrop-blur-xl transition-all duration-300 flex flex-col justify-between space-y-3 overflow-hidden hover:-translate-y-0.5 ${
                isDarkMode
                  ? "bg-black/45 border-emerald-900/75 hover:border-emerald-400/55 shadow-[0_10px_26px_rgba(0,0,0,0.38)] hover:shadow-[0_14px_32px_rgba(16,185,129,0.15)]"
                  : "bg-white/88 border-emerald-300/85 hover:border-emerald-600/75 shadow-[0_10px_24px_rgba(16,185,129,0.1)] hover:shadow-[0_14px_30px_rgba(16,185,129,0.18)]"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`inline-flex items-center gap-1.5 font-mono font-bold text-[10px] uppercase tracking-[0.16em] ${
                      isDarkMode ? "text-emerald-300" : "text-emerald-700"
                    }`}
                  >
                    <Calendar size={13} />
                    <span>Meta Semanal</span>
                  </div>

                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      isDarkMode
                        ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-300"
                        : "bg-emerald-50 border-emerald-300 text-emerald-800"
                    }`}
                  >
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h4
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.04em] leading-snug break-words flex items-start gap-1.5 ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    <Sparkles
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        isDarkMode ? "text-emerald-400" : "text-emerald-700"
                      }`}
                    />
                    <span>{routine.title}</span>
                  </h4>

                  <p
                    className={`text-xs leading-relaxed break-words ${
                      isDarkMode ? "text-zinc-300" : "text-[#24382f]"
                    }`}
                  >
                    {routine.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}