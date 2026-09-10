import { useState, useEffect } from "react";
import {
  Dumbbell,
  CheckCircle2,
  Calendar,
  Check,
  Layers,
  Edit3,
  X,
  Info,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Clock,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";

interface Exercise {
  name: string;
  sets: number | string;
  reps: number | string;
  gifUrl?: string;
  initialPosition?: string;
  execution?: string;
  returnMovement?: string;
}

interface Workout {
  id: string;
  day?: string;
  title: string;
  description: string;
  completed: boolean;
  exercises?: Exercise[];
}

interface WorkoutsTabProps {
  workouts: Workout[];
  toggleComplete: (id: string) => void;
  onUpdateWorkoutDay: (workoutId: string, newDay: string) => void;
}

const WEEK_DAYS = [
  { id: "todos", label: "Todos os Treinos" },
  { id: "segunda", label: "Segunda-feira" },
  { id: "terca", label: "Terça-feira" },
  { id: "quarta", label: "Quarta-feira" },
  { id: "quinta", label: "Quinta-feira" },
  { id: "sexta", label: "Sexta-feira" },
  { id: "sabado", label: "Sábado" },
  { id: "domingo", label: "Domingo" },
];

const OPTIONS_DAYS = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

export default function WorkoutsTab({
  workouts,
  toggleComplete,
  onUpdateWorkoutDay,
}: WorkoutsTabProps) {
  const [selectedFilter, setSelectedFilter] = useState("todos");
  const [checkedExercises, setCheckedExercises] = useState<
    Record<string, boolean>
  >({});
  const [editingDayWorkoutId, setEditingDayWorkoutId] = useState<string | null>(
    null,
  );

  // Estados para o Modal de Detalhes
  const [selectedExerciseModal, setSelectedExerciseModal] =
    useState<Exercise | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Estados do Cronômetro de Descanso (dentro do modal)
  const [showTimerSection, setShowTimerSection] = useState<boolean>(false);
  const [restTime, setRestTime] = useState<number>(60);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Lógica do temporizador regressivo
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      toast.success("Tempo de descanso encerrado! Bora pro próximo set! 💪", {
        id: "rest-over",
      });
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  const startRestTimer = (seconds: number) => {
    setRestTime(seconds);
    setTimeLeft(seconds);
    setIsTimerRunning(true);
    toast(`Cronômetro iniciado: ${seconds}s de descanso`, {
      icon: "⏱️",
    });
  };

  const toggleTimerPlayPause = () => {
    if (timeLeft === 0) {
      setTimeLeft(restTime);
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(restTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleOpenExerciseModal = (exercise: Exercise) => {
    setSelectedExerciseModal(exercise);
    setShowTimerSection(false);
    setIsModalOpen(true);
  };

  const toggleExerciseCheck = (
    filterKey: string,
    workoutId: string,
    index: number,
  ) => {
    const key = `${filterKey}-${workoutId}-${index}`;
    setCheckedExercises((prev) => {
      const nextState = !prev[key];
      if (nextState) {
        toast.success("Exercício concluído!", { id: `ex-${key}` });
      }
      return { ...prev, [key]: nextState };
    });
  };

  const handleToggleCompleteWorkout = (workout: Workout) => {
    toggleComplete(workout.id);
    const willBeCompleted = !workout.completed;

    setCheckedExercises((prev) => {
      const updated = { ...prev };
      workout.exercises?.forEach((_, idx) => {
        const keysToUpdate = [
          `${selectedFilter}-${workout.id}-${idx}`,
          `todos-${workout.id}-${idx}`,
        ];
        keysToUpdate.forEach((key) => {
          if (willBeCompleted) {
            updated[key] = true;
          } else {
            delete updated[key];
          }
        });
      });
      return updated;
    });

    if (willBeCompleted) {
      toast.success("Treino concluído com sucesso! 🎉");
    } else {
      toast("Treino marcado como pendente.", { icon: "⚠️" });
    }
  };

  const filteredWorkouts = workouts.filter((workout) => {
    if (selectedFilter === "todos") return true;
    if (!workout.day) return false;

    const normalizeText = (text: string) =>
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/-/g, " ")
        .trim();

    const workoutDay = normalizeText(workout.day);
    const targetDay = normalizeText(
      WEEK_DAYS.find((d) => d.id === selectedFilter)?.label || "",
    );

    const baseWorkoutDay = workoutDay.split(" ")[0];
    const baseTargetDay = targetDay.split(" ")[0];

    return (
      workoutDay === targetDay ||
      workoutDay.includes(targetDay) ||
      targetDay.includes(workoutDay) ||
      baseWorkoutDay === baseTargetDay
    );
  });

  const currentLabel =
    WEEK_DAYS.find((d) => d.id === selectedFilter)?.label || "Treinos";

  const completedCount = workouts.filter((w) => w.completed).length;
  const totalCount = workouts.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 relative max-w-full overflow-hidden px-1 sm:px-0">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-black text-fg-primary tracking-tight">
            Sua Rotina de Treinos
          </h3>
          <p className="text-sm text-fg-muted">
            Clique no ícone "i" para ver os detalhes e acionar o cronômetro de
            descanso.
          </p>
        </div>
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto">
          Personal Trainer
        </span>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0 border border-brand/20">
            <Dumbbell size={22} />
          </div>
          <div>
            <p className="text-xs text-fg-muted font-medium uppercase tracking-wider">
              Treinos Atribuídos
            </p>
            <p className="text-2xl font-black text-fg-primary">{totalCount}</p>
          </div>
        </div>

        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p className="text-xs text-fg-muted font-medium uppercase tracking-wider">
              Treinos Concluídos
            </p>
            <p className="text-2xl font-black text-fg-primary">
              {completedCount}
            </p>
          </div>
        </div>

        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-xs text-fg-muted font-medium uppercase tracking-wider">
              Taxa de Conclusão
            </p>
            <p className="text-2xl font-black text-fg-primary">
              {progressPercent}%
            </p>
          </div>
        </div>
      </div>

      {/* Seletor de Filtros de Dias (Scrollável no mobile) */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
        {WEEK_DAYS.map((d) => {
          const isSelected = selectedFilter === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setSelectedFilter(d.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-2 ${
                isSelected
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface text-fg-muted border-edge hover:border-brand/40 hover:text-fg-primary"
              }`}
            >
              {d.id === "todos" ? <Layers size={14} /> : <Calendar size={14} />}
              <span>{d.label.split("-")[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Lista de Treinos */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-edge pb-2">
          {selectedFilter === "todos" ? (
            <Layers size={18} className="text-brand" />
          ) : (
            <Calendar size={18} className="text-brand" />
          )}
          <h4 className="text-lg font-bold text-fg-primary tracking-wide">
            {currentLabel}
          </h4>
        </div>

        {filteredWorkouts.length === 0 ? (
          <div className="bg-surface/50 border border-edge/60 border-dashed p-8 rounded-2xl text-center">
            <p className="text-xs font-semibold text-fg-muted uppercase tracking-wider">
              💤 Nenhum treino programado para este dia
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredWorkouts.map((workout) => {
              const isEditingThis = editingDayWorkoutId === workout.id;

              return (
                <div
                  key={workout.id}
                  className={`p-4 sm:p-6 rounded-2xl shadow-sm bg-surface border border-edge transition-all border-l-4 ${
                    workout.completed
                      ? "border-l-brand bg-brand/5"
                      : "border-l-brand/50"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <div className="w-full sm:w-auto">
                      <div className="mb-3">
                        {workout.day && !isEditingThis ? (
                          <div
                            onClick={() => setEditingDayWorkoutId(workout.id)}
                            className="group inline-flex items-center gap-1.5 bg-brand/10 text-brand border border-brand/30 hover:border-brand font-bold px-3 py-1 rounded-lg uppercase tracking-wider text-xs cursor-pointer transition-all shadow-xs"
                          >
                            <Calendar size={13} className="text-brand" />
                            <span>{workout.day}</span>
                            <Edit3
                              size={12}
                              className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-brand"
                            />
                          </div>
                        ) : (
                          <div>
                            <select
                              value={workout.day || ""}
                              onChange={(e) => {
                                if (e.target.value) {
                                  onUpdateWorkoutDay(
                                    workout.id,
                                    e.target.value,
                                  );
                                  setEditingDayWorkoutId(null);
                                  toast.success(
                                    `Treino movido para ${e.target.value}!`,
                                  );
                                }
                              }}
                              onBlur={() => {
                                if (workout.day) setEditingDayWorkoutId(null);
                              }}
                              autoFocus
                              className="w-full sm:w-64 p-2.5 bg-surface-2 border border-brand/50 rounded-xl text-fg-primary text-xs font-semibold focus:outline-none focus:border-brand transition-all cursor-pointer"
                            >
                              <option value="" disabled>
                                Selecione o dia...
                              </option>
                              {OPTIONS_DAYS.map((dayOption) => (
                                <option key={dayOption} value={dayOption}>
                                  {dayOption}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                      <h4 className="text-base sm:text-lg font-bold text-fg-primary mt-1">
                        {workout.title}
                      </h4>
                      <p className="text-fg-muted text-xs sm:text-sm">
                        {workout.description}
                      </p>
                    </div>

                    <button
                      onClick={() => handleToggleCompleteWorkout(workout)}
                      className={`w-full sm:w-auto justify-center group px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer shrink-0 border ${
                        workout.completed
                          ? "bg-brand text-white border-brand hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/50"
                          : "bg-surface-2 text-fg-primary border-edge hover:bg-brand/10 hover:text-brand"
                      }`}
                    >
                      {workout.completed ? (
                        <>
                          <CheckCircle2
                            size={16}
                            className="block group-hover:hidden"
                          />
                          <X size={16} className="hidden group-hover:block" />
                          <span className="block group-hover:hidden">
                            Treino concluído
                          </span>
                          <span className="hidden group-hover:block">
                            Marcar como não concluído
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock
                            size={16}
                            className="block group-hover:hidden text-fg-muted"
                          />
                          <CheckCircle2
                            size={16}
                            className="hidden group-hover:block text-brand"
                          />
                          <span className="block group-hover:hidden">
                            Treino pendente
                          </span>
                          <span className="hidden group-hover:block">
                            Marcar Concluído
                          </span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Lista de Exercícios */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-edge">
                    {workout.exercises?.map((ex: Exercise, idx: number) => {
                      const checkKey = `${selectedFilter}-${workout.id}-${idx}`;
                      const globalCheckKey = `todos-${workout.id}-${idx}`;
                      const isChecked =
                        !!checkedExercises[checkKey] ||
                        !!checkedExercises[globalCheckKey] ||
                        workout.completed;

                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border flex justify-between items-center text-sm transition-all group/ex ${
                            isChecked
                              ? "bg-brand/10 border-brand/30 opacity-75"
                              : "bg-surface-2 border-edge hover:border-brand/50 hover:bg-brand/5"
                          }`}
                        >
                          <div
                            onClick={() =>
                              toggleExerciseCheck(
                                selectedFilter,
                                workout.id,
                                idx,
                              )
                            }
                            className="flex items-center gap-3 overflow-hidden cursor-pointer flex-1"
                          >
                            <div
                              className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
                                isChecked
                                  ? "bg-brand border-brand text-white"
                                  : "border-edge bg-surface text-transparent"
                              }`}
                            >
                              <Check size={12} strokeWidth={3} />
                            </div>
                            <span
                              className={`font-semibold text-xs sm:text-sm transition-all truncate ${
                                isChecked
                                  ? "line-through text-fg-muted"
                                  : "text-fg-primary"
                              }`}
                            >
                              {idx + 1}. {ex.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-2">
                            <span className="text-brand font-medium text-xs bg-brand/10 border border-brand/20 px-2 py-1 rounded-lg">
                              {ex.sets}×{ex.reps}
                            </span>
                            <button
                              title="Ver como executar"
                              onClick={() => handleOpenExerciseModal(ex)}
                              className="p-1.5 rounded-lg bg-surface border border-edge text-fg-muted hover:text-brand hover:border-brand transition-colors cursor-pointer"
                            >
                              <Info size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL DE DETALHES DO EXERCÍCIO */}
      {isModalOpen && selectedExerciseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-fadeIn">
          <div className="bg-surface border border-edge w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header do Modal */}
            <div className="flex justify-between items-center p-4 border-b border-edge">
              <h4 className="text-sm sm:text-base font-bold text-fg-primary uppercase tracking-wider flex items-center gap-2">
                <Dumbbell size={18} className="text-brand" />
                Detalhes do Exercício
              </h4>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowTimerSection(!showTimerSection)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
                    showTimerSection
                      ? "bg-brand text-white border-brand shadow-xs"
                      : "bg-surface-2 text-fg-muted border-edge hover:text-brand hover:border-brand/50"
                  }`}
                  title="Abrir Cronômetro de Descanso"
                >
                  <Clock size={16} />
                  <span className="hidden sm:inline">Descanso</span>
                </button>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-surface-2 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {/* CRONÔMETRO EXPANSÍVEL */}
              {showTimerSection && (
                <div className="bg-surface-2 border border-brand/40 p-3 sm:p-4 rounded-2xl shadow-inner space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Timer size={18} className="text-brand" />
                      <span className="text-xs font-bold uppercase tracking-wider text-fg-primary">
                        Cronômetro de Descanso
                      </span>
                    </div>
                    <span className="text-xl font-black font-mono text-brand">
                      {formatTime(timeLeft > 0 ? timeLeft : restTime)}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                    <div className="grid grid-cols-4 sm:flex items-center gap-1">
                      {[30, 45, 60, 90].map((sec) => (
                        <button
                          key={sec}
                          onClick={() => startRestTimer(sec)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border text-center ${
                            restTime === sec && timeLeft > 0
                              ? "bg-brand text-white border-brand"
                              : "bg-surface text-fg-muted border-edge hover:text-fg-primary"
                          }`}
                        >
                          {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-end gap-1 shrink-0">
                      <button
                        onClick={toggleTimerPlayPause}
                        className={`p-2 rounded-xl text-white font-bold transition-all cursor-pointer flex-1 sm:flex-none flex items-center justify-center ${
                          isTimerRunning ? "bg-amber-500" : "bg-brand"
                        }`}
                      >
                        {isTimerRunning ? (
                          <Pause size={14} />
                        ) : (
                          <Play size={14} />
                        )}
                      </button>
                      <button
                        onClick={resetTimer}
                        className="p-2 rounded-xl bg-surface border border-edge text-fg-muted hover:text-fg-primary transition-colors cursor-pointer flex items-center justify-center"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-center">
                <h3 className="text-lg sm:text-xl font-black text-fg-primary capitalize">
                  {selectedExerciseModal.name}
                </h3>
              </div>

              {selectedExerciseModal.gifUrl && (
                <div className="flex justify-center bg-surface-2 border border-edge rounded-xl p-3 overflow-hidden shadow-inner">
                  <img
                    src={selectedExerciseModal.gifUrl}
                    alt={selectedExerciseModal.name}
                    className="max-h-48 sm:max-h-52 object-contain rounded-lg"
                  />
                </div>
              )}

              {selectedExerciseModal.initialPosition && (
                <div className="bg-surface-2 border border-edge p-3.5 rounded-xl space-y-1">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-brand">
                    📌 Posição Inicial:
                  </h5>
                  <p className="text-xs text-fg-muted leading-relaxed whitespace-pre-line">
                    {selectedExerciseModal.initialPosition}
                  </p>
                </div>
              )}

              {selectedExerciseModal.execution && (
                <div className="bg-surface-2 border border-edge p-3.5 rounded-xl space-y-1">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-brand">
                    ⚡ Execução:
                  </h5>
                  <p className="text-xs text-fg-muted leading-relaxed whitespace-pre-line">
                    {selectedExerciseModal.execution}
                  </p>
                </div>
              )}

              {selectedExerciseModal.returnMovement && (
                <div className="bg-surface-2 border border-edge p-3.5 rounded-xl space-y-1">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-brand">
                    🔄 Retorno:
                  </h5>
                  <p className="text-xs text-fg-muted leading-relaxed whitespace-pre-line">
                    {selectedExerciseModal.returnMovement}
                  </p>
                </div>
              )}

              {!selectedExerciseModal.initialPosition &&
                !selectedExerciseModal.execution &&
                !selectedExerciseModal.returnMovement && (
                  <div className="text-center py-6 text-fg-muted text-xs">
                    Nenhuma instrução detalhada cadastrada para este exercício.
                  </div>
                )}
            </div>

            <div className="p-4 border-t border-edge flex justify-end bg-surface-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-brand/90 transition-all text-center"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
