import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
  initialFilter?: string;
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
  initialFilter = "todos",
}: WorkoutsTabProps) {
  const [selectedFilter, setSelectedFilter] = useState(initialFilter);
  const [checkedExercises, setCheckedExercises] = useState<
    Record<string, boolean>
  >({});
  const [editingDayWorkoutId, setEditingDayWorkoutId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (initialFilter) {
      setSelectedFilter(initialFilter);
    }
  }, [initialFilter]);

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

  const [selectedExerciseModal, setSelectedExerciseModal] =
    useState<Exercise | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalAnimatedIn, setIsModalAnimatedIn] = useState(false);

  const [showTimerSection, setShowTimerSection] = useState<boolean>(false);
  const [restTime, setRestTime] = useState<number>(60);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isModalOpen) {
      setIsModalAnimatedIn(false);
      return;
    }

    const rafId = requestAnimationFrame(() => {
      setIsModalAnimatedIn(true);
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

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
    setIsModalAnimatedIn(false);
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

  const statCardClass = `relative rounded-2xl border p-4 sm:p-5 flex items-center gap-4 backdrop-blur-xl overflow-hidden transition-all duration-300 ${
    isDarkMode
      ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/50 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
      : "bg-white/85 border-emerald-300/85 hover:border-emerald-500/70 shadow-[0_10px_25px_rgba(16,185,129,0.1)]"
  }`;

  const statIconBoxClass = `w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
    isDarkMode
      ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
      : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
  }`;

  const modalContent =
    isModalOpen && selectedExerciseModal && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={() => setIsModalOpen(false)}
            className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 transition-opacity duration-200 ${
              isModalAnimatedIn ? "opacity-100" : "opacity-0"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: isDarkMode
                  ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
                  : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
              }}
              className={`relative border w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all duration-200 ease-out ${
                isModalAnimatedIn
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 translate-y-2"
              } ${
                isDarkMode
                  ? "border-emerald-500/45 text-white"
                  : "border-emerald-400/80 text-[#0a1912]"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

              <div
                className={`flex justify-between items-center gap-2 p-4 border-b ${
                  isDarkMode ? "border-emerald-900/75" : "border-emerald-200/90"
                }`}
              >
                <h4 className="font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2 min-w-0">
                  <Dumbbell
                    size={17}
                    className={
                      isDarkMode
                        ? "text-emerald-400 shrink-0"
                        : "text-emerald-700 shrink-0"
                    }
                  />
                  <span className="truncate">Detalhes do Exercício</span>
                </h4>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowTimerSection(!showTimerSection)}
                    className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                      showTimerSection
                        ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-white border-emerald-400/50 shadow-xs"
                        : isDarkMode
                          ? "bg-black/50 text-zinc-200 border-emerald-900/80 hover:border-emerald-400 hover:text-emerald-300"
                          : "bg-white/85 text-[#0a1912] border-emerald-300 hover:border-emerald-600"
                    }`}
                    title="Abrir Cronômetro de Descanso"
                  >
                    <Clock size={15} />
                    <span className="hidden sm:inline">Descanso</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    aria-label="Fechar modal"
                    className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/70 text-zinc-300 hover:text-white hover:border-emerald-400"
                        : "bg-white/80 border-emerald-200 text-[#3a5246] hover:text-[#0a1912] hover:border-emerald-600"
                    }`}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
                {showTimerSection && (
                  <div
                    className={`border p-3.5 sm:p-4 rounded-2xl space-y-3 ${
                      isDarkMode
                        ? "bg-black/55 border-emerald-400/45"
                        : "bg-white/90 border-emerald-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Timer
                          size={17}
                          className={
                            isDarkMode ? "text-emerald-400" : "text-emerald-700"
                          }
                        />
                        <span className="font-['Orbitron',sans-serif] text-[11px] font-bold uppercase tracking-wider">
                          Cronômetro de Descanso
                        </span>
                      </div>
                      <span
                        className={`text-xl font-black font-mono ${
                          isDarkMode ? "text-emerald-300" : "text-emerald-700"
                        }`}
                      >
                        {formatTime(timeLeft > 0 ? timeLeft : restTime)}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                      <div className="grid grid-cols-4 sm:flex items-center gap-1.5">
                        {[30, 45, 60, 90].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => startRestTimer(sec)}
                            className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer border text-center ${
                              restTime === sec && timeLeft > 0
                                ? "bg-emerald-600 text-white border-emerald-400"
                                : isDarkMode
                                  ? "bg-black/45 text-zinc-300 border-emerald-900/75 hover:border-emerald-400"
                                  : "bg-[#e8f3ee] text-[#0a1912] border-emerald-300 hover:border-emerald-600"
                            }`}
                          >
                            {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={toggleTimerPlayPause}
                          className={`p-2 rounded-xl text-white font-bold transition-all cursor-pointer flex-1 sm:flex-none flex items-center justify-center ${
                            isTimerRunning ? "bg-amber-500" : "bg-emerald-600"
                          }`}
                        >
                          {isTimerRunning ? (
                            <Pause size={14} />
                          ) : (
                            <Play size={14} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={resetTimer}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-center ${
                            isDarkMode
                              ? "bg-black/45 border-emerald-900/75 text-zinc-300 hover:text-white"
                              : "bg-white border-emerald-300 text-[#3a5246] hover:text-[#0a1912]"
                          }`}
                        >
                          <RotateCcw size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-center">
                  <h3 className="font-['Orbitron',sans-serif] text-base sm:text-xl font-extrabold uppercase tracking-[0.04em]">
                    {selectedExerciseModal.name}
                  </h3>
                </div>

                {selectedExerciseModal.gifUrl && (
                  <div
                    className={`flex justify-center border rounded-2xl p-3 overflow-hidden ${
                      isDarkMode
                        ? "bg-black/50 border-emerald-900/75"
                        : "bg-white/90 border-emerald-200"
                    }`}
                  >
                    <img
                      src={selectedExerciseModal.gifUrl}
                      alt={selectedExerciseModal.name}
                      className="max-h-48 sm:max-h-52 object-contain rounded-xl"
                    />
                  </div>
                )}

                {selectedExerciseModal.initialPosition && (
                  <div
                    className={`border p-3.5 rounded-2xl space-y-1 ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/75"
                        : "bg-white/85 border-emerald-200/90"
                    }`}
                  >
                    <h5
                      className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }`}
                    >
                      📌 Posição Inicial:
                    </h5>
                    <p
                      className={`text-xs leading-relaxed whitespace-pre-line ${
                        isDarkMode ? "text-zinc-300" : "text-[#24382f]"
                      }`}
                    >
                      {selectedExerciseModal.initialPosition}
                    </p>
                  </div>
                )}

                {selectedExerciseModal.execution && (
                  <div
                    className={`border p-3.5 rounded-2xl space-y-1 ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/75"
                        : "bg-white/85 border-emerald-200/90"
                    }`}
                  >
                    <h5
                      className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }`}
                    >
                      ⚡ Execução:
                    </h5>
                    <p
                      className={`text-xs leading-relaxed whitespace-pre-line ${
                        isDarkMode ? "text-zinc-300" : "text-[#24382f]"
                      }`}
                    >
                      {selectedExerciseModal.execution}
                    </p>
                  </div>
                )}

                {selectedExerciseModal.returnMovement && (
                  <div
                    className={`border p-3.5 rounded-2xl space-y-1 ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/75"
                        : "bg-white/85 border-emerald-200/90"
                    }`}
                  >
                    <h5
                      className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }`}
                    >
                      🔄 Retorno:
                    </h5>
                    <p
                      className={`text-xs leading-relaxed whitespace-pre-line ${
                        isDarkMode ? "text-zinc-300" : "text-[#24382f]"
                      }`}
                    >
                      {selectedExerciseModal.returnMovement}
                    </p>
                  </div>
                )}

                {!selectedExerciseModal.initialPosition &&
                  !selectedExerciseModal.execution &&
                  !selectedExerciseModal.returnMovement && (
                    <div
                      className={`text-center py-6 text-xs ${
                        isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                      }`}
                    >
                      Nenhuma instrução detalhada cadastrada para este
                      exercício.
                    </div>
                  )}
              </div>

              <div
                className={`p-4 border-t flex justify-end ${
                  isDarkMode
                    ? "border-emerald-900/75 bg-black/40"
                    : "border-emerald-200/90 bg-white/75"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 text-white font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider cursor-pointer transition-all text-center shadow-[0_0_18px_rgba(16,185,129,0.28)]"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="space-y-6 relative max-w-full overflow-hidden px-0.5 sm:px-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3
            className={`font-['Orbitron',sans-serif] text-lg sm:text-xl font-extrabold uppercase tracking-[0.04em] ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            Rotina de{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
              Treinos
            </span>
          </h3>
          <p
            className={`text-xs sm:text-sm mt-1 ${
              isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
            }`}
          >
            Clique no ícone &ldquo;i&rdquo; para ver os detalhes e acionar o
            cronômetro de descanso.
          </p>
        </div>

        <span
          className={`text-[10px] font-mono font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full border self-start sm:self-auto shrink-0 ${
            isDarkMode
              ? "bg-emerald-950/75 text-emerald-300 border-emerald-400/35"
              : "bg-white/90 text-emerald-800 border-emerald-500/40"
          }`}
        >
          Meus Treinos
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className={statCardClass}>
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
          <div className={statIconBoxClass}>
            <Dumbbell size={21} />
          </div>
          <div>
            <p
              className={`text-[10px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.12em] ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Treinos Atribuídos
            </p>
            <p
              className={`font-['Orbitron',sans-serif] text-2xl font-extrabold mt-0.5 ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {totalCount}
            </p>
          </div>
        </div>

        <div className={statCardClass}>
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
          <div className={statIconBoxClass}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <p
              className={`text-[10px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.12em] ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Treinos Concluídos
            </p>
            <p
              className={`font-['Orbitron',sans-serif] text-2xl font-extrabold mt-0.5 ${
                isDarkMode ? "text-emerald-300" : "text-emerald-700"
              }`}
            >
              {completedCount}
            </p>
          </div>
        </div>

        <div className={statCardClass}>
          <div className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />
          <div className={statIconBoxClass}>
            <TrendingUp size={21} />
          </div>
          <div>
            <p
              className={`text-[10px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.12em] ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Taxa de Conclusão
            </p>
            <p
              className={`font-['Orbitron',sans-serif] text-2xl font-extrabold mt-0.5 ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {progressPercent}%
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 sm:mx-0 sm:px-0 scrollbar-none">
        {WEEK_DAYS.map((d) => {
          const isSelected = selectedFilter === d.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedFilter(d.id)}
              className={`px-3.5 sm:px-4 py-2 rounded-xl font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-200 cursor-pointer border flex items-center gap-2 shrink-0 ${
                isSelected
                  ? "bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.3)]"
                  : isDarkMode
                    ? "bg-black/45 text-zinc-300 border-emerald-900/75 hover:border-emerald-400/60 hover:text-white"
                    : "bg-white/85 text-[#24382f] border-emerald-300/85 hover:border-emerald-600 hover:text-[#0a1912]"
              }`}
            >
              {d.id === "todos" ? <Layers size={13} /> : <Calendar size={13} />}
              <span>{d.label.split("-")[0]}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <div
          className={`flex items-center gap-2 border-b pb-2.5 ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          {selectedFilter === "todos" ? (
            <Layers
              size={17}
              className={isDarkMode ? "text-emerald-400" : "text-emerald-700"}
            />
          ) : (
            <Calendar
              size={17}
              className={isDarkMode ? "text-emerald-400" : "text-emerald-700"}
            />
          )}
          <h4
            className={`font-['Orbitron',sans-serif] text-sm sm:text-base font-bold uppercase tracking-[0.06em] ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            {currentLabel}
          </h4>
        </div>

        {filteredWorkouts.length === 0 ? (
          <div
            className={`border border-dashed p-8 rounded-2xl text-center backdrop-blur-sm ${
              isDarkMode
                ? "bg-black/35 border-emerald-900/75"
                : "bg-white/75 border-emerald-300/90"
            }`}
          >
            <p
              className={`font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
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
                  className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl transition-all duration-300 overflow-hidden ${
                    workout.completed
                      ? isDarkMode
                        ? "bg-emerald-950/35 border-emerald-400/55 shadow-[0_12px_32px_rgba(16,185,129,0.14)]"
                        : "bg-emerald-50/90 border-emerald-500/75 shadow-[0_10px_28px_rgba(16,185,129,0.14)]"
                      : isDarkMode
                        ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/45 shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
                        : "bg-white/88 border-emerald-300/85 hover:border-emerald-500/70 shadow-[0_10px_26px_rgba(16,185,129,0.1)]"
                  }`}
                >
                  <div
                    className={`pointer-events-none absolute inset-y-0 left-0 w-1 ${
                      workout.completed
                        ? "bg-gradient-to-b from-emerald-400 via-teal-300 to-emerald-500"
                        : isDarkMode
                          ? "bg-gradient-to-b from-emerald-500/70 via-emerald-700/40 to-transparent"
                          : "bg-gradient-to-b from-emerald-600 via-teal-500/60 to-transparent"
                    }`}
                  />

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pl-1">
                    <div className="w-full sm:w-auto min-w-0">
                      <div className="mb-2.5">
                        {workout.day && !isEditingThis ? (
                          <button
                            type="button"
                            onClick={() => setEditingDayWorkoutId(workout.id)}
                            className={`group inline-flex items-center gap-1.5 font-mono font-bold px-3 py-1 rounded-lg uppercase tracking-wider text-[11px] cursor-pointer transition-all border ${
                              isDarkMode
                                ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/35 hover:border-emerald-400"
                                : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:border-emerald-600"
                            }`}
                          >
                            <Calendar size={12} />
                            <span>{workout.day}</span>
                            <Edit3
                              size={11}
                              className="opacity-65 group-hover:opacity-100 transition-opacity ml-0.5"
                            />
                          </button>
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
                              className={`w-full sm:w-64 p-2.5 border rounded-xl text-xs font-semibold focus:outline-none transition-all cursor-pointer ${
                                isDarkMode
                                  ? "bg-black/65 border-emerald-400/60 text-white"
                                  : "bg-white border-emerald-600 text-[#0a1912]"
                              }`}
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

                      <h4
                        className={`font-['Orbitron',sans-serif] text-base sm:text-lg font-extrabold uppercase tracking-[0.04em] ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      >
                        {workout.title}
                      </h4>
                      <p
                        className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                          isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                        }`}
                      >
                        {workout.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleCompleteWorkout(workout)}
                      className={`w-full sm:w-auto justify-center group px-4 py-2.5 rounded-xl font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 cursor-pointer shrink-0 border active:scale-[0.99] ${
                        workout.completed
                          ? "bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 text-white border-emerald-400/50 hover:from-rose-600 hover:via-rose-500 hover:to-rose-700 hover:border-rose-400/60 shadow-[0_0_18px_rgba(16,185,129,0.25)]"
                          : isDarkMode
                            ? "bg-black/55 text-zinc-100 border-emerald-900/80 hover:border-emerald-400 hover:text-emerald-300"
                            : "bg-white text-[#0a1912] border-emerald-300 hover:border-emerald-600 hover:text-emerald-800"
                      }`}
                    >
                      {workout.completed ? (
                        <>
                          <CheckCircle2
                            size={15}
                            className="block group-hover:hidden"
                          />
                          <X size={15} className="hidden group-hover:block" />
                          <span className="block group-hover:hidden">
                            Treino concluído
                          </span>
                          <span className="hidden group-hover:block">
                            Marcar como pendente
                          </span>
                        </>
                      ) : (
                        <>
                          <Clock
                            size={15}
                            className={`block group-hover:hidden ${
                              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                            }`}
                          />
                          <CheckCircle2
                            size={15}
                            className="hidden group-hover:block text-emerald-500"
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

                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 mt-4 pt-4 border-t pl-1 ${
                      isDarkMode
                        ? "border-emerald-900/70"
                        : "border-emerald-200/90"
                    }`}
                  >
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
                          className={`p-3 rounded-xl border flex justify-between items-center gap-2 text-sm transition-all duration-200 ${
                            isChecked
                              ? isDarkMode
                                ? "bg-emerald-950/55 border-emerald-500/35 opacity-80"
                                : "bg-emerald-50 border-emerald-400/70 opacity-85"
                              : isDarkMode
                                ? "bg-black/40 border-emerald-950 hover:border-emerald-500/50 hover:bg-emerald-950/30"
                                : "bg-[#e8f3ee]/75 border-emerald-200/90 hover:border-emerald-500 hover:bg-white/90"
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
                            className="flex items-center gap-3 overflow-hidden cursor-pointer flex-1 min-w-0"
                          >
                            <div
                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                                isChecked
                                  ? "bg-emerald-500 border-emerald-400 text-white"
                                  : isDarkMode
                                    ? "border-emerald-800 bg-black/50 text-transparent"
                                    : "border-emerald-300 bg-white text-transparent"
                              }`}
                            >
                              <Check size={12} strokeWidth={3} />
                            </div>
                            <span
                              className={`font-semibold text-xs sm:text-sm transition-all truncate ${
                                isChecked
                                  ? isDarkMode
                                    ? "line-through text-zinc-400"
                                    : "line-through text-[#4c695b]"
                                  : isDarkMode
                                    ? "text-white"
                                    : "text-[#0a1912]"
                              }`}
                            >
                              {idx + 1}. {ex.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <span
                              className={`font-mono font-bold text-[11px] px-2 py-1 rounded-lg border ${
                                isDarkMode
                                  ? "text-emerald-300 bg-emerald-500/15 border-emerald-400/30"
                                  : "text-emerald-800 bg-emerald-500/15 border-emerald-500/35"
                              }`}
                            >
                              {ex.sets}×{ex.reps}
                            </span>
                            <button
                              type="button"
                              title="Ver como executar"
                              onClick={() => handleOpenExerciseModal(ex)}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                isDarkMode
                                  ? "bg-black/55 border-emerald-900/80 text-zinc-300 hover:text-emerald-300 hover:border-emerald-400"
                                  : "bg-white border-emerald-300 text-[#3a5246] hover:text-emerald-800 hover:border-emerald-600"
                              }`}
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

      {modalContent}
    </div>
  );
}
