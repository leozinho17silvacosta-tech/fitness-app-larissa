import React, { useState, useEffect } from "react";
import {
  Dumbbell,
  Calendar as CalendarIcon,
  History,
  Calculator,
  ArrowRight,
  Trophy,
  Camera,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

interface HomeTabProps {
  workouts: any[];
  setActiveTab: (tab: string) => void;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
}

export default function HomeTab({
  workouts,
  setActiveTab,
  completedCount,
  totalCount,
  progressPercent,
}: HomeTabProps) {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const [bannerMouse, setBannerMouse] = useState({ x: 0, y: 0 });
  const [isHoveringBanner, setIsHoveringBanner] = useState(false);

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

  const pendingWorkouts = workouts.filter((w) => !w.completed).slice(0, 2);

  const cardShellClass = `group/card relative rounded-2xl sm:rounded-3xl border p-5 sm:p-6 flex flex-col justify-between backdrop-blur-xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 ${
    isDarkMode
      ? "bg-black/45 border-emerald-900/75 hover:border-emerald-400/55 shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:shadow-[0_16px_38px_rgba(16,185,129,0.16)]"
      : "bg-white/85 border-emerald-300/85 hover:border-emerald-600/75 shadow-[0_10px_28px_rgba(16,185,129,0.1)] hover:shadow-[0_16px_34px_rgba(16,185,129,0.18)]"
  }`;

  const iconBadgeClass = `p-2.5 rounded-xl border shrink-0 transition-transform duration-300 group-hover/card:scale-105 ${
    isDarkMode
      ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
      : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
  }`;

  const actionLinkClass = `text-[11px] font-['Orbitron',sans-serif] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer shrink-0 transition-colors ${
    isDarkMode
      ? "text-emerald-300 hover:text-emerald-200"
      : "text-emerald-700 hover:text-emerald-900"
  }`;

  const secondaryBtnClass = `w-full py-2.5 px-4 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer text-center mt-4 active:scale-[0.99] ${
    isDarkMode
      ? "bg-emerald-950/40 hover:bg-emerald-950/75 border-emerald-800/70 hover:border-emerald-400/60 text-zinc-100"
      : "bg-[#e8f3ee]/80 hover:bg-[#d6e9e0] border-emerald-300/90 hover:border-emerald-600 text-[#0a1912]"
  }`;

  const cardTitleClass = `font-['Orbitron',sans-serif] font-bold text-xs sm:text-sm uppercase tracking-[0.05em] ${
    isDarkMode ? "text-white" : "text-[#0a1912]"
  }`;

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-0.5 sm:px-0">
      {/* Welcome Banner Futurista com Spotlight */}
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setBannerMouse({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }}
        onMouseEnter={() => setIsHoveringBanner(true)}
        onMouseLeave={() => setIsHoveringBanner(false)}
        style={{
          background: isDarkMode
            ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
            : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #ffffff 100%)",
        }}
        className={`relative p-5 sm:p-8 rounded-2xl sm:rounded-3xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-5 sm:gap-6 overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/40 shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
            : "border-emerald-400/75 shadow-[0_16px_38px_rgba(16,185,129,0.16)]"
        }`}
      >
        {/* Spotlight */}
        <div
          className="pointer-events-none absolute -inset-px transition-opacity duration-300"
          style={{
            opacity: isHoveringBanner ? 1 : 0,
            background: isDarkMode
              ? `radial-gradient(460px circle at ${bannerMouse.x}px ${bannerMouse.y}px, rgba(74, 222, 128, 0.14), transparent 50%)`
              : `radial-gradient(460px circle at ${bannerMouse.x}px ${bannerMouse.y}px, rgba(16, 185, 129, 0.18), transparent 50%)`,
          }}
        />

        {/* Linha de Energia Superior */}
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        {/* Cantoneiras HUD */}
        <span className="pointer-events-none absolute top-3 left-3 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-500/70 rounded-tl-sm" />
        <span className="pointer-events-none absolute top-3 right-3 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-500/70 rounded-tr-sm" />
        <span className="pointer-events-none absolute bottom-3 left-3 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-500/50 rounded-bl-sm" />
        <span className="pointer-events-none absolute bottom-3 right-3 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-500/50 rounded-br-sm" />

        <div className="relative z-10 space-y-2.5 w-full md:w-auto">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${
              isDarkMode
                ? "bg-emerald-950/75 border-emerald-400/35 text-emerald-300"
                : "bg-white/85 border-emerald-500/40 text-emerald-800"
            }`}
          >
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]">
              Painel Geral
            </span>
          </div>

          <h3
            className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] leading-snug ${
              isDarkMode
                ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                : "text-[#0a1912]"
            }`}
          >
            Pronto para focar na sua{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
              evolução hoje?
            </span>
          </h3>

          <p
            className={`text-xs sm:text-sm max-w-lg leading-relaxed ${
              isDarkMode ? "text-zinc-300" : "text-[#24382f]"
            }`}
          >
            Acompanhe seus treinos do dia, revise suas rotinas semanais e
            mantenha sua consistência em alta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("workouts")}
          className="group/btn relative z-10 w-full md:w-auto justify-center overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 text-white font-['Orbitron',sans-serif] font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl transition-all duration-300 shadow-[0_0_24px_rgba(16,185,129,0.35)] hover:shadow-[0_0_34px_rgba(16,185,129,0.55)] flex items-center gap-2 cursor-pointer shrink-0 active:scale-[0.99]"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <span className="relative flex items-center gap-2">
            <span>Ver Todos os Treinos</span>
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover/btn:translate-x-1"
            />
          </span>
        </button>
      </div>

      {/* Grid de Atalhos / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Card de Treinos Pendentes */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <Dumbbell size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>
                  Treinos Pendentes
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("workouts")}
                className={actionLinkClass}
              >
                <span>Ver tudo</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="space-y-3">
              {pendingWorkouts.length === 0 ? (
                <div
                  className={`p-4 rounded-2xl border text-center text-xs sm:text-sm flex items-center justify-center gap-2 ${
                    isDarkMode
                      ? "bg-black/40 border-emerald-900/70 text-emerald-200"
                      : "bg-[#e8f3ee]/80 border-emerald-200 text-emerald-900"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Nenhum treino pendente no momento! 🎉</span>
                </div>
              ) : (
                pendingWorkouts.map((w) => (
                  <div
                    key={w.id}
                    className={`p-3.5 sm:p-4 rounded-2xl border flex justify-between items-center gap-3 transition-colors ${
                      isDarkMode
                        ? "bg-black/40 border-emerald-950 hover:border-emerald-800/80"
                        : "bg-[#e8f3ee]/75 border-emerald-200/90 hover:border-emerald-400"
                    }`}
                  >
                    <div className="overflow-hidden min-w-0">
                      <h5
                        className={`font-bold text-xs sm:text-sm truncate ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      >
                        {w.title}
                      </h5>
                      <p
                        className={`text-xs mt-0.5 ${
                          isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                        }`}
                      >
                        {w.exercises?.length || 0} exercícios cadastrados
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border shrink-0 ${
                        isDarkMode
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                          : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                      }`}
                    >
                      Pendente
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Card de Rotinas Semanais */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <CalendarIcon size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>
                  Rotinas da Semana
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("routines")}
                className={actionLinkClass}
              >
                <span>Detalhes</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Mantenha o foco na divisão correta de grupos musculares para
              maximizar seus resultados semanais.
            </p>

            <div
              className={`mt-4 p-4 rounded-2xl border space-y-2.5 ${
                isDarkMode
                  ? "bg-black/40 border-emerald-950"
                  : "bg-[#e8f3ee]/80 border-emerald-200/90"
              }`}
            >
              <div className="flex justify-between items-center text-xs font-semibold gap-2">
                <span
                  className={`truncate ${
                    isDarkMode ? "text-zinc-100" : "text-[#0a1912]"
                  }`}
                >
                  Superior / Inferior / Cardio
                </span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider shrink-0 ${
                    isDarkMode ? "text-emerald-300" : "text-emerald-700"
                  }`}
                >
                  Divisão Ativa · {progressPercent}%
                </span>
              </div>

              <div
                className={`w-full h-2 rounded-full overflow-hidden border p-[1px] ${
                  isDarkMode
                    ? "bg-black/70 border-emerald-950"
                    : "bg-white border-emerald-200"
                }`}
              >
                <div
                  className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("routines")}
            className={secondaryBtnClass}
          >
            Ver Cronograma Completo
          </button>
        </div>

        {/* Card de Conquistas */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <Trophy size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>
                  Conquistas e Níveis
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("gamification")}
                className={actionLinkClass}
              >
                <span>Ver conquistas</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Acompanhe sua pontuação de XP, ofensivas de dias seguidos e
              desbloqueie novas medalhas pelo seu desempenho.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("gamification")}
            className={secondaryBtnClass}
          >
            Abrir Medalhas
          </button>
        </div>

        {/* Card de Minha Evolução */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <Camera size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>
                  Minha Evolução
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("evolution")}
                className={actionLinkClass}
              >
                <span>Ver evolução</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Registre suas fotos corporais e acompanhe o histórico de peso para
              visualizar suas transformações.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("evolution")}
            className={secondaryBtnClass}
          >
            Acompanhar Evolução
          </button>
        </div>

        {/* Card de Histórico */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <History size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>Seu Histórico</h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={actionLinkClass}
              >
                <span>Ver histórico</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Você já acumulou{" "}
              <strong
                className={
                  isDarkMode
                    ? "text-emerald-300 font-bold"
                    : "text-[#0a1912] font-bold"
                }
              >
                {completedCount} treinos concluídos
              </strong>{" "}
              ao longo da sua jornada com a personal.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={secondaryBtnClass}
          >
            Abrir Histórico Completo
          </button>
        </div>

        {/* Card de Calculadora de Calorias */}
        <div className={cardShellClass}>
          <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

          <div>
            <div className="flex justify-between items-center gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={iconBadgeClass}>
                  <Calculator size={19} />
                </div>
                <h4 className={`${cardTitleClass} truncate`}>
                  Calculadora TMB
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("calculator")}
                className={actionLinkClass}
              >
                <span>Acessar</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Precisa recalcular seus gastos diários de calorias com base no seu
              peso e altura atuais?
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={secondaryBtnClass}
          >
            Abrir Calculadora
          </button>
        </div>
      </div>
    </div>
  );
}