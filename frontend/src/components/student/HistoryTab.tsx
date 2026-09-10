import { useState } from "react";
import {
  History as HistoryIcon,
  CheckCircle2,
  Dumbbell,
  ChevronDown,
} from "lucide-react";

interface Exercise {
  name: string;
  sets: number | string;
  reps: number | string;
}

interface Workout {
  id: string;
  day?: string;
  title: string;
  description: string;
  completed: boolean;
  exercises?: Exercise[];
  updatedAt?: string;
}

interface HistoryTabProps {
  workouts?: Workout[];
}

export default function HistoryTab({ workouts = [] }: HistoryTabProps) {
  // Estado para controlar quais IDs de treinos estão expandidos
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(
    null,
  );

  const completedWorkouts = Array.isArray(workouts)
    ? workouts.filter((workout) => workout?.completed)
    : [];

  const toggleExpand = (id: string) => {
    setExpandedWorkoutId(expandedWorkoutId === id ? null : id);
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-1 sm:px-0">
      {/* Header do Histórico */}
      <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand/10 text-brand rounded-2xl border border-brand/20 shrink-0">
            <HistoryIcon size={24} />
          </div>
          <div className="overflow-hidden">
            <h3 className="text-lg sm:text-xl font-black text-fg-primary tracking-tight truncate">
              Histórico de Conclusões
            </h3>
            <p className="text-fg-muted text-xs sm:text-sm">
              Você completou um total de{" "}
              <span className="font-bold text-brand">
                {completedWorkouts.length} treinos
              </span>{" "}
              nesta jornada.
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Treinos Finalizados */}
      <div className="space-y-4">
        <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-fg-muted">
          Treinos Finalizados ({completedWorkouts.length})
        </h4>

        {completedWorkouts.length === 0 ? (
          <div className="bg-surface/50 border border-edge/60 border-dashed p-6 sm:p-8 rounded-3xl text-center">
            <p className="text-xs font-semibold text-fg-muted uppercase tracking-wider px-2">
              Nenhum treino concluído no histórico ainda. Vamos começar? 🚀
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {completedWorkouts.map((workout) => {
              const isExpanded = expandedWorkoutId === workout.id;

              return (
                <div
                  key={workout.id}
                  className="rounded-3xl bg-surface border border-edge overflow-hidden transition-all shadow-sm"
                >
                  {/* Cabeçalho do Card (Clicável) */}
                  <div
                    onClick={() => toggleExpand(workout.id)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 cursor-pointer hover:bg-surface-2/40 transition-colors"
                  >
                    <div className="flex items-start gap-3 w-full sm:w-auto overflow-hidden">
                      <div className="p-2 bg-brand/10 text-brand rounded-xl mt-0.5 shrink-0">
                        <CheckCircle2 size={18} />
                      </div>
                      <div className="overflow-hidden flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="font-bold text-fg-primary text-sm sm:text-base truncate max-w-full">
                            {workout.title}
                          </h5>
                          {workout.day && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-surface-2 text-fg-muted px-2 py-0.5 rounded-md border border-edge shrink-0">
                              {workout.day}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-fg-muted mt-0.5 line-clamp-2">
                          {workout.description ||
                            "Treino concluído com sucesso."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-edge/60">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand bg-brand/10 border border-brand/20 px-3 py-1.5 rounded-xl">
                        <Dumbbell size={14} className="shrink-0" />
                        <span>{workout.exercises?.length || 0} exercícios</span>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`text-fg-muted transition-transform duration-200 shrink-0 ${
                          isExpanded ? "rotate-180 text-brand" : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Conteúdo Expansível (Slide Down) */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100 border-t border-edge p-4 sm:p-5 bg-surface-2/20"
                        : "grid-rows-[0fr] opacity-0 overflow-hidden"
                    }`}
                  >
                    <div className="overflow-hidden space-y-3">
                      <h6 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                        Exercícios Realizados:
                      </h6>
                      {workout.exercises && workout.exercises.length > 0 ? (
                        <div className="space-y-2">
                          {workout.exercises.map((exercise, index) => (
                            <div
                              key={index}
                              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 rounded-2xl bg-surface border border-edge text-xs sm:text-sm"
                            >
                              <span className="font-medium text-fg-primary truncate max-w-full">
                                {index + 1}. {exercise.name}
                              </span>
                              <div className="flex items-center gap-2 text-xs text-fg-muted w-full sm:w-auto justify-end">
                                <span className="bg-surface-2 px-2.5 py-1 rounded-xl border border-edge font-semibold">
                                  {exercise.sets} séries
                                </span>
                                <span className="bg-surface-2 px-2.5 py-1 rounded-xl border border-edge font-semibold">
                                  {exercise.reps} reps
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-fg-muted italic">
                          Nenhum exercício cadastrado para este treino.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
