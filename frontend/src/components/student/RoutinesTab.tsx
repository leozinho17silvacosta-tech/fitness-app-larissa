import { Calendar, Layers } from "lucide-react";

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
  return (
    <div className="bg-surface p-4 sm:p-8 rounded-2xl border border-edge shadow-sm space-y-4 max-w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="w-full sm:w-auto">
          <h3 className="text-lg sm:text-xl font-black text-fg-primary tracking-tight">
            Rotinas e Metas Semanais
          </h3>
          <p className="text-fg-muted text-xs sm:text-sm mt-1">
            Aqui você pode acompanhar as diretrizes de hábitos, descanso e foco
            cadastradas pelo seu personal.
          </p>
        </div>
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto shrink-0">
          <Calendar size={13} />
          Cronograma
        </span>
      </div>

      {!routines || routines.length === 0 ? (
        <div className="bg-surface-2 border border-edge/60 border-dashed p-6 sm:p-8 rounded-2xl text-center space-y-2 mt-4">
          <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center mx-auto border border-brand/20">
            <Layers size={22} />
          </div>
          <p className="text-xs sm:text-sm font-bold text-fg-primary">
            Nenhuma rotina cadastrada no momento
          </p>
          <p className="text-xs text-fg-muted max-w-sm mx-auto">
            Assim que o administrador atualizar as metas ou rotinas semanais,
            elas aparecerão aqui para você acompanhar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-4">
          {routines.map((routine, index) => (
            <div
              key={routine.id || index}
              className="p-4 sm:p-5 rounded-2xl bg-surface-2 border border-edge hover:border-brand/40 transition-all shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-wider">
                <Calendar size={14} />
                <span>Meta Semanal</span>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-fg-primary break-words">
                  {routine.title}
                </h4>
                <p className="text-xs text-fg-muted leading-relaxed break-words">
                  {routine.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
