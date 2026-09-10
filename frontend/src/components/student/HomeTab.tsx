import {
  Dumbbell,
  Calendar as CalendarIcon,
  History,
  Calculator,
  ArrowRight,
  Trophy,
  Camera,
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
  const pendingWorkouts = workouts.filter((w) => !w.completed).slice(0, 2);

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-1 sm:px-0">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand/20 via-surface to-surface p-6 sm:p-8 rounded-3xl border border-edge shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 w-full md:w-auto">
          <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
            Visão Geral
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight">
            Pronto para focar na sua evolução hoje?
          </h3>
          <p className="text-fg-muted text-xs sm:text-sm max-w-lg leading-relaxed">
            Acompanhe seus treinos do dia, revise suas rotinas semanais e
            mantenha sua consistência em alta.
          </p>
        </div>
        <button
          onClick={() => setActiveTab("workouts")}
          className="w-full md:w-auto justify-center bg-brand hover:opacity-90 text-white font-semibold px-6 py-3 rounded-2xl transition-all shadow-sm flex items-center gap-2 cursor-pointer shrink-0 text-sm"
        >
          Ver Todos os Treinos <ArrowRight size={18} />
        </button>
      </div>

      {/* Grid de Atalhos / Cards Minimizados */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Card de Treinos Recentes */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <Dumbbell size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Treinos Pendentes
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("workouts")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Ver tudo <ArrowRight size={14} />
              </button>
            </div>

            <div className="space-y-3">
              {pendingWorkouts.length === 0 ? (
                <div className="p-4 rounded-2xl bg-surface-2 border border-edge text-center text-xs sm:text-sm text-fg-muted">
                  Nenhum treino pendente no momento! 🎉
                </div>
              ) : (
                pendingWorkouts.map((w) => (
                  <div
                    key={w.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-surface-2 border border-edge flex justify-between items-center gap-3"
                  >
                    <div className="overflow-hidden">
                      <h5 className="font-bold text-xs sm:text-sm text-fg-primary truncate">
                        {w.title}
                      </h5>
                      <p className="text-xs text-fg-muted">
                        {w.exercises?.length || 0} exercícios cadastrados
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-brand/10 text-brand font-semibold border border-brand/25 shrink-0">
                      Pendente
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Card de Rotinas Semanais (Resumo) */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <CalendarIcon size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Rotinas da Semana
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("routines")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Detalhes <ArrowRight size={14} />
              </button>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              Mantenha o foco na divisão correta de grupos musculares para
              maximizar seus resultados semanais.
            </p>
            <div className="mt-4 p-4 rounded-2xl bg-surface-2 border border-edge space-y-2">
              <div className="flex justify-between text-xs font-medium gap-2">
                <span className="text-fg-primary truncate">
                  Superior / Inferior / Cardio
                </span>
                <span className="text-brand shrink-0">Divisão Ativa</span>
              </div>
              <div className="w-full bg-surface h-2 rounded-full overflow-hidden border border-edge">
                <div
                  className="bg-brand h-full rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("routines")}
            className="w-full py-2.5 rounded-xl border border-edge bg-surface-2 hover:border-brand/40 text-xs font-semibold text-fg-primary transition-all cursor-pointer text-center mt-4"
          >
            Ver Cronograma Completo
          </button>
        </div>

        {/* Card de Conquistas (Gamification) */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <Trophy size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Conquistas e Níveis
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("gamification")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Ver conquistas <ArrowRight size={14} />
              </button>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              Acompanhe sua pontuação de XP, ofensivas de dias seguidos e
              desbloqueie novas medalhas pelo seu desempenho.
            </p>
          </div>
          <button
            onClick={() => setActiveTab("gamification")}
            className="w-full py-2.5 rounded-xl border border-edge bg-surface-2 hover:border-brand/40 text-xs font-semibold text-fg-primary transition-all cursor-pointer text-center mt-4"
          >
            Abrir Medalhas
          </button>
        </div>

        {/* Card de Minha Evolução */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <Camera size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Minha Evolução
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("evolution")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Ver evolução <ArrowRight size={14} />
              </button>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              Registre suas fotos corporais e acompanhe o histórico de peso para
              visualizar suas transformações.
            </p>
          </div>
          <button
            onClick={() => setActiveTab("evolution")}
            className="w-full py-2.5 rounded-xl border border-edge bg-surface-2 hover:border-brand/40 text-xs font-semibold text-fg-primary transition-all cursor-pointer text-center mt-4"
          >
            Acompanhar Evolução
          </button>
        </div>

        {/* Card de Histórico e Progresso */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <History size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Seu Histórico
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("history")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Ver histórico <ArrowRight size={14} />
              </button>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              Você já acumulou{" "}
              <strong className="text-fg-primary">
                {completedCount} treinos concluídos
              </strong>{" "}
              ao longo da sua jornada com a personal.
            </p>
          </div>
          <button
            onClick={() => setActiveTab("history")}
            className="w-full py-2.5 rounded-xl border border-edge bg-surface-2 hover:border-brand/40 text-xs font-semibold text-fg-primary transition-all cursor-pointer text-center mt-4"
          >
            Abrir Histórico Completo
          </button>
        </div>

        {/* Card de Calculadora de Calorias */}
        <div className="bg-surface p-5 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
                  <Calculator size={20} />
                </div>
                <h4 className="font-bold text-fg-primary text-base">
                  Calculadora TMB
                </h4>
              </div>
              <button
                onClick={() => setActiveTab("calculator")}
                className="text-xs font-semibold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                Acessar <ArrowRight size={14} />
              </button>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              Precisa recalcular seus gastos diários de calorias com base no seu
              peso e altura atuais?
            </p>
          </div>
          <button
            onClick={() => setActiveTab("calculator")}
            className="w-full py-2.5 rounded-xl border border-edge bg-surface-2 hover:border-brand/40 text-xs font-semibold text-fg-primary transition-all cursor-pointer text-center mt-4"
          >
            Abrir Calculadora
          </button>
        </div>
      </div>
    </div>
  );
}
