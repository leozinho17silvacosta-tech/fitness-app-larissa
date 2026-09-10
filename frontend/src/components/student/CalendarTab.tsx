import { useState } from "react";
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

export default function CalendarTab({
  workouts = [],
  onSelectWorkout,
}: CalendarTabProps) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);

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

  const getFilterIdFromDate = (dateObj: Date) => {
    const dayOfWeek = dateObj.getDay();
    const filterMap = [
      "domingo",
      "segunda",
      "terca",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
    ];
    return filterMap[dayOfWeek];
  };

  const handleDayClick = (dateObj: Date) => {
    setSelectedDate(dateObj);
  };

  const handleWorkoutClick = (workout: Workout) => {
    if (onSelectWorkout && workout.day) {
      const normalized = normalizeText(workout.day);
      let filterId = "todos";

      if (normalized.includes("segunda")) filterId = "segunda";
      else if (normalized.includes("terca")) filterId = "terca";
      else if (normalized.includes("quarta")) filterId = "quarta";
      else if (normalized.includes("quinta")) filterId = "quinta";
      else if (normalized.includes("sexta")) filterId = "sexta";
      else if (normalized.includes("sabado")) filterId = "sabado";
      else if (normalized.includes("domingo")) filterId = "domingo";

      onSelectWorkout(workout.id, filterId);
    }
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-1 sm:px-0">
      {/* Header da Seção */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight flex items-center gap-2">
            <CalendarIcon className="text-brand shrink-0" size={22} />
            Calendário de Atividades
          </h3>
          <p className="text-xs sm:text-sm text-fg-muted leading-relaxed">
            Acompanhe sua constância mensal e visualize os treinos sincronizados
            com os dias da semana.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-surface border border-edge px-3.5 py-2 rounded-xl shadow-xs w-full sm:w-auto justify-center sm:justify-start">
          <CalendarDays size={16} className="text-brand shrink-0" />
          <span className="text-xs font-bold text-fg-primary uppercase tracking-wider">
            {completedWorkoutsInMonthCount} dias concluídos este mês
          </span>
        </div>
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendário Mensal */}
        <div className="lg:col-span-2 bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h4 className="text-base font-bold text-fg-primary capitalize">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h4>
            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
              <button
                onClick={handlePrevMonth}
                className="p-2.5 rounded-xl bg-surface-2 border border-edge text-fg-primary hover:border-brand/40 hover:text-brand transition-all cursor-pointer"
                title="Mês Anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => {
                  const newMonth = today.getMonth();
                  const newYear = today.getFullYear();
                  setCurrentMonth(newMonth);
                  setCurrentYear(newYear);
                  setSelectedDate(today);
                  if (onSelectWorkout) {
                    onSelectWorkout("", getFilterIdFromDate(today));
                  }
                }}
                className="px-4 py-2 rounded-xl bg-surface-2 border border-edge text-xs font-bold text-fg-primary hover:border-brand/40 hover:text-brand transition-all cursor-pointer"
              >
                Hoje
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2.5 rounded-xl bg-surface-2 border border-edge text-fg-primary hover:border-brand/40 hover:text-brand transition-all cursor-pointer"
                title="Próximo Mês"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
            {WEEK_DAYS_HEADER.map((d, i) => (
              <span
                key={i}
                className="text-[10px] sm:text-xs font-bold text-fg-muted uppercase tracking-wider"
              >
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: firstDayIndex }).map((_, index) => {
              const dayNum = prevMonthDays - firstDayIndex + index + 1;
              return (
                <div
                  key={`prev-${index}`}
                  className="aspect-square p-1.5 rounded-xl bg-surface-2/30 border border-transparent flex flex-col justify-between items-center opacity-30 select-none"
                >
                  <span className="text-xs font-semibold text-fg-muted">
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
                <div
                  key={`current-${dayNum}`}
                  onClick={() => handleDayClick(dateObj)}
                  className={`aspect-square p-1 sm:p-2 rounded-xl border flex flex-col justify-between items-center transition-all cursor-pointer relative group ${
                    isSelected
                      ? "bg-brand text-white border-brand shadow-md scale-102"
                      : isToday
                        ? "border-brand/60 bg-brand/5 text-fg-primary"
                        : "bg-surface-2 border-edge hover:border-brand/40 text-fg-primary"
                  }`}
                >
                  <div className="w-full flex justify-between items-center">
                    <span
                      className={`text-xs font-bold ${
                        isSelected ? "text-white" : "text-fg-primary"
                      }`}
                    >
                      {dayNum}
                    </span>
                    {isToday && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                    )}
                  </div>

                  {hasWorkouts ? (
                    <div className="flex items-center justify-center my-auto">
                      <div
                        className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                          allCompleted
                            ? isSelected
                              ? "bg-white"
                              : "bg-emerald-500"
                            : isSelected
                              ? "bg-white/80"
                              : "bg-brand"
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
                      className={`text-[8px] sm:text-[9px] font-semibold truncate w-full text-center ${
                        isSelected ? "text-white/90" : "text-fg-muted"
                      }`}
                    >
                      {dayWorkouts.length}{" "}
                      {dayWorkouts.length === 1 ? "treino" : "treinos"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detalhes da Data Selecionada */}
        <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="border-b border-edge pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                Detalhes da Data
              </span>
              <h4 className="text-base font-bold text-fg-primary capitalize truncate">
                {selectedDate
                  ? selectedDate.toLocaleDateString("pt-BR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })
                  : "Selecione um dia"}
              </h4>
            </div>

            {selectedDateWorkouts.length === 0 ? (
              <div className="py-8 sm:py-12 text-center space-y-3 bg-surface-2/50 border border-edge/60 border-dashed rounded-2xl">
                <Dumbbell size={28} className="mx-auto text-fg-muted/50" />
                <p className="text-xs font-semibold text-fg-muted uppercase tracking-wider px-2">
                  Nenhum treino programado para este dia da semana.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[250px] sm:max-h-[300px] overflow-y-auto pr-1">
                {selectedDateWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    onClick={() => handleWorkoutClick(workout)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer group hover:border-brand/60 hover:shadow-xs ${
                      workout.completed
                        ? "bg-brand/10 border-brand/30"
                        : "bg-surface-2 border-edge"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="overflow-hidden">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                          {workout.day}
                        </span>
                        <h5 className="text-sm font-bold text-fg-primary flex items-center gap-1.5 group-hover:text-brand transition-colors truncate">
                          {workout.title}
                          <ArrowUpRight
                            size={14}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-brand shrink-0"
                          />
                        </h5>
                      </div>
                      {workout.completed && (
                        <CheckCircle2
                          size={16}
                          className="text-brand shrink-0 mt-0.5"
                        />
                      )}
                    </div>
                    <p className="text-xs text-fg-muted mt-1 line-clamp-2">
                      {workout.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface-2 p-4 rounded-2xl border border-edge space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-fg-muted font-medium">
                Treinos programados no mês:
              </span>
              <span className="font-bold text-fg-primary">
                {totalWorkoutsScheduledInMonth}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-fg-muted font-medium">
                Dias concluídos:
              </span>
              <span className="font-bold text-brand">
                {completedWorkoutsInMonthCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
