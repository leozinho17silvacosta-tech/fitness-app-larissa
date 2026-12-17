import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Dumbbell,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

interface Workout {
  id: string;
  day?: string;
  title: string;
  description: string;
  completed: boolean;
}

interface CalendarTabProps {
  workouts?: Workout[];
  onSelectWorkout?: (workoutId: string, dayFilter?: string) => void;
}

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const WEEK_DAYS_HEADER = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const DAY_NAME_TO_INDEX: Record<string, number> = {
  domingo: 0,
  "segunda-feira": 1,
  "terca-feira": 2,
  "quarta-feira": 3,
  "quinta-feira": 4,
  "sexta-feira": 5,
  sabado: 6,
};

function resolveWorkoutDayFilter(rawDay?: string): string {
  if (!rawDay) return "todos";

  const normalized = rawDay
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (normalized.includes("segunda")) return "segunda";
  if (normalized.includes("terca")) return "terca";
  if (normalized.includes("quarta")) return "quarta";
  if (normalized.includes("quinta")) return "quinta";
  if (normalized.includes("sexta")) return "sexta";
  if (normalized.includes("sabado")) return "sabado";
  if (normalized.includes("domingo")) return "domingo";

  return "todos";
}

export default function CalendarTab({
  workouts = [],
  onSelectWorkout,
}: CalendarTabProps) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);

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

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  const normalizeText = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const getWorkoutsForDate = (date: Date) => {
    if (!Array.isArray(workouts)) return [];
    const dayOfWeek = date.getDay();
    return workouts.filter((w) => {
      if (!w || !w.day) return false;
      const normalizedWorkoutDay = normalizeText(w.day);

      const targetIndex = Object.entries(DAY_NAME_TO_INDEX).find(([key]) =>
        normalizedWorkoutDay.includes(key),
      )?.[1];

      return targetIndex === dayOfWeek;
    });
  };

  const selectedDateWorkouts = selectedDate
    ? getWorkoutsForDate(selectedDate)
    : [];

  const totalWorkoutsScheduledInMonth = (() => {
    let count = 0;
    const dateCursor = new Date(currentYear, currentMonth, 1);
    while (dateCursor.getMonth() === currentMonth) {
      const dayWorkouts = getWorkoutsForDate(dateCursor);
      count += dayWorkouts.length;
      dateCursor.setDate(dateCursor.getDate() + 1);
    }
    return count;
  })();

  const completedWorkoutsInMonthCount = (() => {
    let count = 0;
    const dateCursor = new Date(currentYear, currentMonth, 1);
    while (dateCursor.getMonth() === currentMonth) {
      const dayWorkouts = getWorkoutsForDate(dateCursor);
      if (dayWorkouts.length > 0 && dayWorkouts.every((w) => w.completed)) {
        count += 1;
      }
      dateCursor.setDate(dateCursor.getDate() + 1);
    }
    return count;
  })();

  const handleDayClick = (dateObj: Date) => {
    setSelectedDate(dateObj);
  };

  const handleWorkoutClick = (workout: Workout) => {
    if (onSelectWorkout) {
      const filterId = resolveWorkoutDayFilter(workout.day);
      onSelectWorkout(workout.id, filterId);
    }
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const panelShellClass = `relative rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
    isDarkMode
      ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
      : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
  }`;

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-0.5 sm:px-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3
            className={`font-['Orbitron',sans-serif] text-lg sm:text-xl font-extrabold uppercase tracking-[0.04em] flex items-center gap-2.5 ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <CalendarIcon
              className={`shrink-0 ${
                isDarkMode ? "text-emerald-400" : "text-emerald-700"
              }`}
              size={20}
            />
            <span>
              Calendário de{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                Atividades
              </span>
            </span>
          </h3>
          <p
            className={`text-xs sm:text-sm mt-1 leading-relaxed ${
              isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
            }`}
          >
            Acompanhe sua constância mensal e visualize os treinos sincronizados
            com os dias da semana.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 border px-3.5 py-2 rounded-full w-full sm:w-auto justify-center sm:justify-start shrink-0 ${
            isDarkMode
              ? "bg-emerald-950/75 border-emerald-400/35 text-emerald-300"
              : "bg-white/90 border-emerald-500/40 text-emerald-800"
          }`}
        >
          <CalendarDays size={14} className="shrink-0" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.16em]">
            {completedWorkoutsInMonthCount} dias concluídos este mês
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        <div
          style={panelShellStyle}
          className={`lg:col-span-2 p-4 sm:p-6 space-y-5 ${panelShellClass}`}
        >
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h4
              className={`font-['Orbitron',sans-serif] text-sm sm:text-base font-bold uppercase tracking-[0.06em] ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {MONTH_NAMES[currentMonth]}{" "}
              <span
                className={isDarkMode ? "text-emerald-300" : "text-emerald-700"}
              >
                {currentYear}
              </span>
            </h4>

            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
              <button
                type="button"
                onClick={handlePrevMonth}
                className={`p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                  isDarkMode
                    ? "bg-black/50 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                    : "bg-white/85 border-emerald-300 text-[#0a1912] hover:border-emerald-600 hover:text-emerald-800"
                }`}
                title="Mês Anterior"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonth(now.getMonth());
                  setCurrentYear(now.getFullYear());
                  setSelectedDate(now);
                }}
                className={`px-4 py-2 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer active:scale-95 ${
                  isDarkMode
                    ? "bg-black/50 border-emerald-900/80 text-zinc-100 hover:border-emerald-400 hover:text-emerald-300"
                    : "bg-white/85 border-emerald-300 text-[#0a1912] hover:border-emerald-600 hover:text-emerald-800"
                }`}
              >
                Hoje
              </button>

              <button
                type="button"
                onClick={handleNextMonth}
                className={`p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                  isDarkMode
                    ? "bg-black/50 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                    : "bg-white/85 border-emerald-300 text-[#0a1912] hover:border-emerald-600 hover:text-emerald-800"
                }`}
                title="Próximo Mês"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
            {WEEK_DAYS_HEADER.map((d, i) => (
              <span
                key={i}
                className={`text-[9px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold uppercase tracking-wider ${
                  isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                }`}
              >
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: firstDayIndex }).map((_, index) => {
              const dayNum = prevMonthDays - firstDayIndex + index + 1;
              return (
                <div
                  key={`prev-${index}`}
                  className={`aspect-square p-1 rounded-xl border border-transparent flex flex-col justify-between items-center opacity-30 select-none ${
                    isDarkMode ? "bg-black/25" : "bg-white/40"
                  }`}
                >
                  <span
                    className={`text-[11px] sm:text-xs font-semibold ${
                      isDarkMode ? "text-zinc-500" : "text-[#3a5246]"
                    }`}
                  >
                    {dayNum}
                  </span>
                </div>
              );
            })}

            {Array.from({ length: totalDaysInMonth }).map((_, index) => {
              const dayNum = index + 1;
              const dateObj = new Date(currentYear, currentMonth, dayNum);
              const dayWorkouts = getWorkoutsForDate(dateObj);
              const hasWorkouts = dayWorkouts.length > 0;
              const allCompleted =
                hasWorkouts && dayWorkouts.every((w) => w.completed);

              const isToday =
                dateObj.getDate() === today.getDate() &&
                dateObj.getMonth() === today.getMonth() &&
                dateObj.getFullYear() === today.getFullYear();

              const isSelected =
                selectedDate &&
                dateObj.getDate() === selectedDate.getDate() &&
                dateObj.getMonth() === selectedDate.getMonth() &&
                dateObj.getFullYear() === selectedDate.getFullYear();

              return (
                <button
                  type="button"
                  key={`current-${dayNum}`}
                  onClick={() => handleDayClick(dateObj)}
                  className={`aspect-square p-1 sm:p-2 rounded-xl border flex flex-col justify-between items-center transition-all duration-200 cursor-pointer relative group ${
                    isSelected
                      ? "bg-gradient-to-br from-emerald-600 via-teal-500 to-emerald-700 text-white border-emerald-400/70 shadow-[0_0_20px_rgba(16,185,129,0.35)] scale-[1.03]"
                      : isToday
                        ? isDarkMode
                          ? "border-emerald-400/75 bg-emerald-950/60 text-white"
                          : "border-emerald-600 bg-emerald-50 text-[#0a1912]"
                        : isDarkMode
                          ? "bg-black/45 border-emerald-950/90 hover:border-emerald-500/60 text-zinc-100"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-500 text-[#0a1912]"
                  }`}
                >
                  <div className="w-full flex justify-between items-center">
                    <span className="font-mono text-[11px] sm:text-xs font-bold leading-none">
                      {dayNum}
                    </span>
                    {isToday && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    )}
                  </div>

                  {hasWorkouts ? (
                    <div className="flex items-center justify-center my-auto">
                      <span
                        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                          allCompleted
                            ? isSelected
                              ? "bg-white"
                              : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                            : isSelected
                              ? "bg-white/80"
                              : isDarkMode
                                ? "bg-teal-400"
                                : "bg-emerald-600"
                        }`}
                        title={
                          allCompleted
                            ? "Treino concluído neste dia"
                            : "Treino programado"
                        }
                      />
                    </div>
                  ) : (
                    <div className="my-auto" />
                  )}

                  {hasWorkouts && (
                    <span
                      className={`hidden sm:block text-[9px] font-mono font-semibold truncate w-full text-center ${
                        isSelected
                          ? "text-white/90"
                          : isDarkMode
                            ? "text-zinc-400"
                            : "text-[#3a5246]"
                      }`}
                    >
                      {dayWorkouts.length}{" "}
                      {dayWorkouts.length === 1 ? "treino" : "treinos"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={panelShellStyle}
          className={`p-4 sm:p-6 flex flex-col justify-between space-y-5 ${panelShellClass}`}
        >
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

          <div className="space-y-4">
            <div
              className={`border-b pb-3 ${
                isDarkMode ? "border-emerald-900/75" : "border-emerald-200/90"
              }`}
            >
              <span
                className={`text-[10px] font-mono font-bold uppercase tracking-[0.18em] block ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                Detalhes da Data
              </span>
              {selectedDate ? (
                <div className="mt-1 space-y-0.5">
                  <h4
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.04em] leading-snug ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    {selectedDate.toLocaleDateString("pt-BR", {
                      weekday: "long",
                    })}
                  </h4>
                  <p
                    className={`text-xs font-semibold capitalize ${
                      isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                    }`}
                  >
                    {selectedDate.toLocaleDateString("pt-BR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ) : (
                <h4
                  className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.04em] mt-1 ${
                    isDarkMode ? "text-white" : "text-[#0a1912]"
                  }`}
                >
                  Selecione um dia
                </h4>
              )}
            </div>

            {selectedDateWorkouts.length === 0 ? (
              <div
                className={`py-8 sm:py-12 text-center space-y-3 border border-dashed rounded-2xl ${
                  isDarkMode
                    ? "bg-black/35 border-emerald-900/75"
                    : "bg-white/75 border-emerald-300/90"
                }`}
              >
                <Dumbbell
                  size={28}
                  className={`mx-auto ${
                    isDarkMode ? "text-zinc-600" : "text-emerald-700/40"
                  }`}
                />
                <p
                  className={`font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 ${
                    isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                  }`}
                >
                  Nenhum treino programado para este dia da semana.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[260px] sm:max-h-[300px] overflow-y-auto pr-1">
                {selectedDateWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    onClick={() => handleWorkoutClick(workout)}
                    className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer group ${
                      workout.completed
                        ? isDarkMode
                          ? "bg-emerald-950/55 border-emerald-400/45 hover:border-emerald-300"
                          : "bg-emerald-50 border-emerald-400/75 hover:border-emerald-600"
                        : isDarkMode
                          ? "bg-black/45 border-emerald-900/75 hover:border-emerald-400/60"
                          : "bg-white/88 border-emerald-200/90 hover:border-emerald-500"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="overflow-hidden min-w-0">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                            isDarkMode ? "text-emerald-300" : "text-emerald-700"
                          }`}
                        >
                          {workout.day}
                        </span>
                        <h5
                          className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.03em] flex items-center gap-1.5 transition-colors truncate mt-0.5 ${
                            isDarkMode
                              ? "text-white group-hover:text-emerald-300"
                              : "text-[#0a1912] group-hover:text-emerald-700"
                          }`}
                        >
                          <span className="truncate">{workout.title}</span>
                          <ArrowUpRight
                            size={14}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-emerald-500 shrink-0"
                          />
                        </h5>
                      </div>
                      {workout.completed && (
                        <CheckCircle2
                          size={16}
                          className={`shrink-0 mt-0.5 ${
                            isDarkMode ? "text-emerald-400" : "text-emerald-600"
                          }`}
                        />
                      )}
                    </div>
                    <p
                      className={`text-xs mt-1.5 line-clamp-2 leading-relaxed ${
                        isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                      }`}
                    >
                      {workout.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className={`p-4 rounded-2xl border space-y-2 ${
              isDarkMode
                ? "bg-black/45 border-emerald-900/75"
                : "bg-white/85 border-emerald-200/90"
            }`}
          >
            <div className="flex justify-between items-center text-xs gap-2">
              <span className={isDarkMode ? "text-zinc-400" : "text-[#3a5246]"}>
                Treinos programados no mês:
              </span>
              <span
                className={`font-mono font-bold ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {totalWorkoutsScheduledInMonth}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs gap-2">
              <span className={isDarkMode ? "text-zinc-400" : "text-[#3a5246]"}>
                Dias concluídos:
              </span>
              <span
                className={`font-mono font-bold ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                {completedWorkoutsInMonthCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
