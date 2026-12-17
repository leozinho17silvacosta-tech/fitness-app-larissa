import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  History as HistoryIcon,
  CheckCircle2,
  Dumbbell,
  ChevronDown,
  Clock,
  Trash2,
  AlertTriangle,
  X,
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

export interface WorkoutHistoryEntry {
  historyId: string;
  workoutId: string;
  day?: string;
  title: string;
  description: string;
  exercises?: Exercise[];
  completedAt: string;
}

interface HistoryTabProps {
  workouts?: Workout[];
  historyLogs?: WorkoutHistoryEntry[];
  onDeleteHistoryEntry?: (historyId: string) => void | Promise<void>;
}

const MODAL_ANIMATION_MS = 220;

function formatCompletedAt(isoString?: string): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryTab({
  workouts = [],
  historyLogs = [],
  onDeleteHistoryEntry,
}: HistoryTabProps) {
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const [entryToDelete, setEntryToDelete] =
    useState<WorkoutHistoryEntry | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const openDeleteModal = (entry: WorkoutHistoryEntry) => {
    setEntryToDelete(entry);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsModalVisible(true);
      });
    });
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setIsModalVisible(false);
    setTimeout(() => {
      setEntryToDelete(null);
    }, MODAL_ANIMATION_MS);
  };

  useEffect(() => {
    if (!entryToDelete) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        closeDeleteModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [entryToDelete, isDeleting]);

  const entries: WorkoutHistoryEntry[] = (() => {
    if (Array.isArray(historyLogs) && historyLogs.length > 0) {
      return historyLogs;
    }

    if (!Array.isArray(workouts)) return [];
    return workouts
      .filter((w) => w?.completed)
      .map((w, idx) => ({
        historyId: `fallback-${w.id}-${idx}`,
        workoutId: w.id,
        day: w.day,
        title: w.title,
        description: w.description,
        exercises: w.exercises,
        completedAt: w.updatedAt || new Date().toISOString(),
      }));
  })();

  const toggleExpand = (id: string) => {
    setExpandedEntryId(expandedEntryId === id ? null : id);
  };

  const handleConfirmDelete = async () => {
    if (!onDeleteHistoryEntry || !entryToDelete || isDeleting) return;

    const targetId = entryToDelete.historyId;
    setIsDeleting(true);
    try {
      await onDeleteHistoryEntry(targetId);
      if (expandedEntryId === targetId) {
        setExpandedEntryId(null);
      }
      setIsDeleting(false);
      setIsModalVisible(false);
      setTimeout(() => {
        setEntryToDelete(null);
      }, MODAL_ANIMATION_MS);
    } catch {
      setIsDeleting(false);
    }
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const deleteModal =
    entryToDelete && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={closeDeleteModal}
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-opacity duration-200 ease-out ${
              isModalVisible
                ? "bg-black/70 backdrop-blur-md opacity-100"
                : "bg-black/0 backdrop-blur-none opacity-0 pointer-events-none"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background:
                  "linear-gradient(155deg, #241618 0%, #141011 52%, #080908 100%)",
              }}
              className={`relative w-full max-w-[350px] sm:max-w-md rounded-3xl border border-rose-500/40 p-4 sm:p-6 overflow-hidden backdrop-blur-2xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] transition-all duration-200 ease-out ${
                isModalVisible
                  ? "scale-100 translate-y-0 opacity-100"
                  : "scale-95 translate-y-2 opacity-0"
              }`}
            >
              {/* Linha de Energia Superior */}
              <div className="pointer-events-none absolute inset-x-8 sm:inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

              {/* Botão Fechar */}
              <button
                type="button"
                disabled={isDeleting}
                onClick={closeDeleteModal}
                aria-label="Fechar modal"
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-xl bg-black/50 border border-rose-900/60 text-zinc-400 hover:text-white hover:border-rose-500/50 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X size={16} />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <div className="p-2.5 sm:p-3 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)] shrink-0">
                  <AlertTriangle
                    size={20}
                    className="sm:w-[22px] sm:h-[22px]"
                  />
                </div>

                <div className="min-w-0">
                  <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400 block">
                    Ação Irreversível
                  </span>
                  <h4 className="font-['Orbitron',sans-serif] text-sm sm:text-base font-extrabold uppercase tracking-[0.04em] text-white mt-0.5 leading-snug">
                    Excluir Registro?
                  </h4>
                </div>
              </div>

              <div className="mt-3.5 sm:mt-4 p-3 rounded-2xl bg-black/50 border border-rose-950/80 space-y-1">
                <p className="font-['Orbitron',sans-serif] text-[11px] sm:text-xs font-bold uppercase tracking-[0.03em] text-white break-words leading-snug">
                  {entryToDelete.title}
                </p>
                {entryToDelete.completedAt && (
                  <p className="text-[10px] sm:text-[11px] font-mono text-zinc-400">
                    Concluído em {formatCompletedAt(entryToDelete.completedAt)}
                  </p>
                )}
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 mt-3 leading-relaxed">
                Tem certeza que deseja remover este treino do seu histórico?
                Essa ação não afeta a sua ficha de treino principal.
              </p>

              <div className="mt-4 sm:mt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={closeDeleteModal}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-black/55 border border-zinc-700 text-zinc-200 hover:border-zinc-500 hover:text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98]"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all cursor-pointer disabled:opacity-60 active:scale-[0.98]"
                >
                  <Trash2 size={14} />
                  <span>{isDeleting ? "Excluindo..." : "Excluir"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="space-y-5 sm:space-y-6 max-w-full overflow-x-clip px-0.5 sm:px-0">
      {/* Header do Histórico */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        <div className="relative z-10 flex items-center gap-3 sm:gap-3.5">
          <div
            className={`p-2.5 sm:p-3 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <HistoryIcon size={20} className="sm:w-[22px] sm:h-[22px]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-['Orbitron',sans-serif] text-sm sm:text-xl font-extrabold uppercase tracking-[0.04em] leading-snug ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              Histórico de{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                Conclusões
              </span>
            </h3>
            <p
              className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Você registrou um total de{" "}
              <span
                className={`font-mono font-bold ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                {entries.length}{" "}
                {entries.length === 1 ? "conclusão" : "conclusões"}
              </span>{" "}
              nesta jornada — mesmo quando remarcados como pendentes depois.
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Treinos Finalizados */}
      <div className="space-y-3.5 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h4
            className={`font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] ${
              isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
            }`}
          >
            Registros de Treinos Concluídos ({entries.length})
          </h4>
        </div>

        {entries.length === 0 ? (
          <div
            className={`border border-dashed p-6 sm:p-8 rounded-2xl sm:rounded-3xl text-center backdrop-blur-sm ${
              isDarkMode
                ? "bg-black/35 border-emerald-900/75"
                : "bg-white/75 border-emerald-300/90"
            }`}
          >
            <p
              className={`font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider px-2 ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Nenhum treino concluído no histórico ainda. Vamos começar? 🚀
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const isExpanded = expandedEntryId === entry.historyId;
              const isFallback = entry.historyId.startsWith("fallback-");
              const formattedDate = formatCompletedAt(entry.completedAt);

              return (
                <div
                  key={entry.historyId}
                  style={panelShellStyle}
                  className={`relative rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-300 backdrop-blur-xl ${
                    isExpanded
                      ? isDarkMode
                        ? "border-emerald-400/60 shadow-[0_14px_36px_rgba(16,185,129,0.16)]"
                        : "border-emerald-600/80 shadow-[0_12px_30px_rgba(16,185,129,0.16)]"
                      : isDarkMode
                        ? "border-emerald-900/75 hover:border-emerald-500/50 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                        : "border-emerald-300/85 hover:border-emerald-500/75 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
                  }`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleExpand(entry.historyId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleExpand(entry.historyId);
                      }
                    }}
                    className={`w-full text-left p-3.5 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 cursor-pointer transition-colors ${
                      isDarkMode
                        ? "hover:bg-emerald-950/35"
                        : "hover:bg-white/55"
                    }`}
                  >
                    <div className="flex items-start gap-3 w-full sm:w-auto min-w-0 flex-1">
                      <div
                        className={`p-2 rounded-xl border mt-0.5 shrink-0 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
                        }`}
                      >
                        <CheckCircle2 size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h5
                            className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.04em] leading-snug break-words ${
                              isDarkMode ? "text-white" : "text-[#0a1912]"
                            }`}
                          >
                            {entry.title}
                          </h5>
                          {entry.day && (
                            <span
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border shrink-0 ${
                                isDarkMode
                                  ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/35"
                                  : "bg-white/90 text-emerald-800 border-emerald-300"
                              }`}
                            >
                              {entry.day}
                            </span>
                          )}
                        </div>

                        <p
                          className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                            isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                          }`}
                        >
                          {entry.description || "Treino concluído com sucesso."}
                        </p>

                        {formattedDate && (
                          <div
                            className={`inline-flex items-center gap-1.5 text-[10px] font-mono mt-1.5 ${
                              isDarkMode
                                ? "text-emerald-300/85"
                                : "text-emerald-800/85"
                            }`}
                          >
                            <Clock size={11} />
                            <span>Concluído em {formattedDate}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={`flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 pt-2.5 sm:pt-0 border-t sm:border-0 shrink-0 ${
                        isDarkMode
                          ? "border-emerald-900/70"
                          : "border-emerald-200/90"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 sm:px-3 py-1.5 rounded-xl border ${
                          isDarkMode
                            ? "text-emerald-300 bg-emerald-500/15 border-emerald-400/30"
                            : "text-emerald-800 bg-emerald-500/15 border-emerald-500/35"
                        }`}
                      >
                        <Dumbbell size={13} className="shrink-0" />
                        <span>{entry.exercises?.length || 0} exercícios</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onDeleteHistoryEntry && !isFallback && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteModal(entry);
                            }}
                            title="Excluir do histórico"
                            aria-label="Excluir registro do histórico"
                            className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer active:scale-95 ${
                              isDarkMode
                                ? "bg-black/45 border-emerald-900/75 text-zinc-400 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-950/35"
                                : "bg-white/90 border-emerald-200 text-[#3a5246] hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                            }`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}

                        <ChevronDown
                          size={18}
                          className={`transition-transform duration-200 shrink-0 ${
                            isExpanded
                              ? isDarkMode
                                ? "rotate-180 text-emerald-300"
                                : "rotate-180 text-emerald-700"
                              : isDarkMode
                                ? "text-zinc-400"
                                : "text-[#3a5246]"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Conteúdo Expansível */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? `grid-rows-[1fr] opacity-100 border-t p-3.5 sm:p-5 ${
                            isDarkMode
                              ? "border-emerald-900/75 bg-black/45"
                              : "border-emerald-200/90 bg-white/75"
                          }`
                        : "grid-rows-[0fr] opacity-0 overflow-hidden"
                    }`}
                  >
                    <div className="overflow-hidden space-y-3">
                      <h6
                        className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.14em] ${
                          isDarkMode
                            ? "text-emerald-300/90"
                            : "text-emerald-800"
                        }`}
                      >
                        Exercícios Realizados:
                      </h6>

                      {entry.exercises && entry.exercises.length > 0 ? (
                        <div className="space-y-2">
                          {entry.exercises.map((exercise, index) => (
                            <div
                              key={index}
                              className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 rounded-2xl border text-xs sm:text-sm ${
                                isDarkMode
                                  ? "bg-black/45 border-emerald-950/90 text-white"
                                  : "bg-white/95 border-emerald-200/90 text-[#0a1912]"
                              }`}
                            >
                              <span className="font-semibold break-words">
                                {index + 1}. {exercise.name}
                              </span>

                              <div
                                className={`flex items-center gap-2 font-mono text-[11px] font-bold w-full sm:w-auto justify-end shrink-0 ${
                                  isDarkMode
                                    ? "text-emerald-200"
                                    : "text-emerald-900"
                                }`}
                              >
                                <span
                                  className={`px-2.5 py-1 rounded-xl border ${
                                    isDarkMode
                                      ? "bg-emerald-950/75 border-emerald-800/70"
                                      : "bg-[#e8f3ee] border-emerald-200"
                                  }`}
                                >
                                  {exercise.sets} séries
                                </span>
                                <span
                                  className={`px-2.5 py-1 rounded-xl border ${
                                    isDarkMode
                                      ? "bg-emerald-950/75 border-emerald-800/70"
                                      : "bg-[#e8f3ee] border-emerald-200"
                                  }`}
                                >
                                  {exercise.reps} reps
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p
                          className={`text-xs italic ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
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

      {deleteModal}
    </div>
  );
}
