import {
  Users,
  Dumbbell,
  PlusCircle,
  MessageSquare,
  ArrowRight,
} from "lucide-react";

interface OverviewTabProps {
  students: any[];
  setActiveTab: (tab: string) => void;
}

export default function OverviewTab({
  students,
  setActiveTab,
}: OverviewTabProps) {
  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      <div className="space-y-1">
        <span className="text-xs bg-brand/25 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
          Visão Geral do Sistema
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight break-words">
          Painel de Controle
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm">
          Acompanhe seus alunos cadastrados, gerencie treinos e converse em
          tempo real.
        </p>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm flex items-center gap-4">
          <div className="p-3 sm:p-4 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
            <Users size={24} className="sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-fg-muted font-medium uppercase tracking-wider truncate">
              Total de Alunos
            </p>
            <h4 className="text-xl sm:text-2xl font-black text-fg-primary truncate">
              {students.length}
            </h4>
          </div>
        </div>

        <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm flex items-center gap-4">
          <div className="p-3 sm:p-4 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
            <Dumbbell size={24} className="sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-fg-muted font-medium uppercase tracking-wider truncate">
              Ações Rápidas
            </p>
            <p className="text-xs sm:text-sm text-fg-primary font-semibold mt-0.5 sm:mt-1 truncate">
              Gerencie treinos com facilidade
            </p>
          </div>
        </div>
      </div>

      {/* Atalhos Rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => setActiveTab("workouts")}
          className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm hover:border-brand/40 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-3 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
              <PlusCircle size={22} />
            </div>
            <div className="min-w-0">
              <h5 className="font-bold text-fg-primary text-sm sm:text-base truncate">
                Montar Novo Treino
              </h5>
              <p className="text-xs text-fg-muted truncate">
                Atribua exercícios e séries
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-fg-muted group-hover:text-brand transition-colors shrink-0 ml-2"
          />
        </div>

        <div
          onClick={() => setActiveTab("routines")}
          className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm hover:border-brand/40 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-3 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
              <Dumbbell size={22} />
            </div>
            <div className="min-w-0">
              <h5 className="font-bold text-fg-primary text-sm sm:text-base truncate">
                Criar Rotina
              </h5>
              <p className="text-xs text-fg-muted truncate">
                Planejamento semanal
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-fg-muted group-hover:text-brand transition-colors shrink-0 ml-2"
          />
        </div>

        <div
          onClick={() => setActiveTab("messages")}
          className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm hover:border-brand/40 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-3 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
              <MessageSquare size={22} />
            </div>
            <div className="min-w-0">
              <h5 className="font-bold text-fg-primary text-sm sm:text-base truncate">
                Chat com Alunos
              </h5>
              <p className="text-xs text-fg-muted truncate">
                Responda dúvidas ao vivo
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-fg-muted group-hover:text-brand transition-colors shrink-0 ml-2"
          />
        </div>
      </div>

      {/* Lista Recente de Alunos */}
      <div className="bg-surface p-4 sm:p-6 md:p-8 rounded-3xl border border-edge shadow-sm space-y-4">
        <div className="flex justify-between items-center gap-2">
          <h4 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2 truncate">
            <Users size={18} className="text-brand shrink-0" />
            <span className="truncate">Alunos Cadastrados Recentemente</span>
          </h4>
          <button
            onClick={() => setActiveTab("students")}
            className="text-xs text-brand font-bold hover:underline cursor-pointer shrink-0"
          >
            Ver todos
          </button>
        </div>

        {students.length === 0 ? (
          <p className="text-xs sm:text-sm text-fg-muted py-4 text-center">
            Nenhum aluno cadastrado no momento.
          </p>
        ) : (
          <div className="space-y-2">
            {students.slice(0, 5).map((student) => (
              <div
                key={student.id}
                className="p-3.5 bg-surface-2 border border-edge rounded-2xl flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <strong className="text-fg-primary text-xs sm:text-sm block truncate">
                    {student.name}
                  </strong>
                  <span className="text-[11px] sm:text-xs text-fg-muted block truncate">
                    {student.email}
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs bg-brand/10 text-brand border border-brand/20 font-semibold px-2.5 py-1 rounded-full shrink-0">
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
