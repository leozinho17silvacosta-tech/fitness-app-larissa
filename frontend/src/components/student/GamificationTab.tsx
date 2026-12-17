import { useState, useEffect, useCallback } from "react";
import api from "../../services/api";
import {
  Trophy,
  Flame,
  Award,
  Zap,
  Lock,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  claimed: boolean;
  progress: number; // 0 a 100
  xpValue: number;
  reward: string;
}

export interface GamificationSummary {
  streakDays: number;
  totalWorkoutsCompleted: number;
  totalHistoryCompletions: number;
  xpPoints: number;
  userLevel: number;
  unlockedAchievements: {
    id: string;
    title: string;
    description: string;
    icon: string;
    reward: string;
    claimed: boolean;
  }[];
}

interface Workout {
  id?: string | number;
  completed?: boolean;
  updatedAt?: string;
  created_at?: string;
}

interface HistoryEntry {
  historyId?: string;
  completedAt?: string;
  completed_at?: string;
}

const APP_TIMEZONE = "America/Sao_Paulo";

function getBrazilDateParts(dateInput?: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  weekday: number; // 0 = dom, 6 = sab
} | null {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;

  const partsFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    weekday: "short",
  });

  const formatted = partsFormatter.formatToParts(d);
  const map: Record<string, string> = {};
  for (const part of formatted) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const rawHour = Number(map.hour);
  const hour = rawHour === 24 ? 0 : rawHour;
  const weekday = weekdayMap[map.weekday] ?? d.getDay();

  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day) ||
    Number.isNaN(hour)
  ) {
    return null;
  }

  return { year, month, day, hour, weekday };
}

function toDayKey(dateInput?: string): string | null {
  const parts = getBrazilDateParts(dateInput);
  if (!parts) return null;
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(
    parts.day,
  ).padStart(2, "0")}`;
}

function toWeekKey(dateInput?: string): string | null {
  const parts = getBrazilDateParts(dateInput);
  if (!parts) return null;
  const copy = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const dayNum = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${copy.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function calculateStreakFromDates(dateStrings: (string | undefined)[]): number {
  const uniqueDays = Array.from(
    new Set(
      dateStrings
        .map((ds) => toDayKey(ds))
        .filter((k): k is string => Boolean(k)),
    ),
  ).sort((a, b) => (a > b ? -1 : 1));

  if (uniqueDays.length === 0) return 0;

  const today = new Date();
  const todayKey = toDayKey(today.toISOString())!;
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDayKey(yesterday.toISOString())!;

  if (uniqueDays[0] !== todayKey && uniqueDays[0] !== yesterdayKey) {
    return 0;
  }

  let streak = 1;
  const cursor = new Date(`${uniqueDays[0]}T12:00:00`);

  for (let i = 1; i < uniqueDays.length; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const expectedKey = toDayKey(cursor.toISOString());
    if (uniqueDays[i] === expectedKey) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export default function GamificationTab() {
  const [streakDays, setStreakDays] = useState<number>(0);
  const [totalWorkoutsCompleted, setTotalWorkoutsCompleted] =
    useState<number>(0);
  const [xpPoints, setXpPoints] = useState<number>(0);
  const [userLevel, setUserLevel] = useState<number>(1);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const user = JSON.parse(localStorage.getItem("@FitnessApp:user") || "{}");
  const claimedStorageKey = `@FitnessApp:claimedAchievements:${user.id || "default"}`;
  const summaryStorageKey = `@FitnessApp:gamificationSummary:${user.id || "default"}`;

  const getClaimedIds = (): string[] => {
    try {
      const raw = localStorage.getItem(claimedStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveClaimedIds = (ids: string[]) => {
    localStorage.setItem(claimedStorageKey, JSON.stringify(ids));
  };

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

  const buildGamificationState = useCallback(
    (
      workouts: Workout[],
      historyEntries: HistoryEntry[],
      claimedIds: string[],
    ) => {
      const currentCompleted = workouts.filter((w) => w.completed).length;
      const totalCompletions =
        historyEntries.length > 0 ? historyEntries.length : currentCompleted;

      const historyDates = historyEntries.map(
        (h) => h.completedAt || h.completed_at,
      );
      const fallbackDates = workouts
        .filter((w) => w.completed)
        .map((w) => w.updatedAt || w.created_at);

      const allDates = historyDates.length > 0 ? historyDates : fallbackDates;
      const currentStreak = calculateStreakFromDates(allDates);

      const validParts = allDates
        .map((ds) => getBrazilDateParts(ds))
        .filter((p): p is NonNullable<ReturnType<typeof getBrazilDateParts>> =>
          Boolean(p),
        );

      const hasWeekendWorkout = validParts.some(
        (p) => p.weekday === 0 || p.weekday === 6,
      );

      const hasMorningWorkout = validParts.some((p) => p.hour < 9);
      const hasNightWorkout = validParts.some((p) => p.hour >= 20);

      const weekDaysMap = new Map<string, Set<string>>();
      for (const entry of allDates) {
        const weekKey = toWeekKey(entry);
        const dayKey = toDayKey(entry);
        if (weekKey && dayKey) {
          if (!weekDaysMap.has(weekKey)) {
            weekDaysMap.set(weekKey, new Set<string>());
          }
          weekDaysMap.get(weekKey)!.add(dayKey);
        }
      }

      const maxDaysInWeek = Array.from(weekDaysMap.values()).reduce(
        (max, set) => Math.max(max, set.size),
        0,
      );

      const rawAchievements = [
        {
          id: "first-workout",
          title: "Primeiro Passo",
          description:
            "Conclua o seu primeiro treino cadastrado na plataforma.",
          icon: "🎯",
          unlocked: totalCompletions >= 1,
          progress: Math.min(Math.round((totalCompletions / 1) * 100), 100),
          xpValue: 100,
          reward: "+100 XP",
        },
        {
          id: "streak-3",
          title: "Ritmo Engrenado",
          description: "Mantenha uma sequência de 3 dias seguidos de treinos.",
          icon: "⚡",
          unlocked: currentStreak >= 3,
          progress: Math.min(Math.round((currentStreak / 3) * 100), 100),
          xpValue: 200,
          reward: "+200 XP",
        },
        {
          id: "total-5",
          title: "Embalado no Treino",
          description: "Complete 5 treinos registrados no histórico.",
          icon: "💪",
          unlocked: totalCompletions >= 5,
          progress: Math.min(Math.round((totalCompletions / 5) * 100), 100),
          xpValue: 250,
          reward: "+250 XP",
        },
        {
          id: "morning-grind",
          title: "Madrugador do Ferro",
          description: "Conclua pelo menos um treino antes das 09h da manhã.",
          icon: "🌅",
          unlocked: hasMorningWorkout,
          progress: hasMorningWorkout ? 100 : 0,
          xpValue: 250,
          reward: "+250 XP",
        },
        {
          id: "night-owl",
          title: "Sessão Noturna",
          description: "Conclua pelo menos um treino a partir das 20h.",
          icon: "🌙",
          unlocked: hasNightWorkout,
          progress: hasNightWorkout ? 100 : 0,
          xpValue: 250,
          reward: "+250 XP",
        },
        {
          id: "streak-5",
          title: "Consistência de Aço",
          description: "Mantenha uma sequência de 5 dias seguidos de treinos.",
          icon: "🔥",
          unlocked: currentStreak >= 5,
          progress: Math.min(Math.round((currentStreak / 5) * 100), 100),
          xpValue: 300,
          reward: "+300 XP",
        },
        {
          id: "weekend-warrior",
          title: "Fim de Semana Ativo",
          description: "Realize pelo menos um treino no sábado ou domingo.",
          icon: "⭐",
          unlocked: hasWeekendWorkout,
          progress: hasWeekendWorkout ? 100 : 0,
          xpValue: 400,
          reward: "+400 XP",
        },
        {
          id: "total-10",
          title: "Resistência Extrema",
          description: "Complete 10 treinos no histórico.",
          icon: "🚀",
          unlocked: totalCompletions >= 10,
          progress: Math.min(Math.round((totalCompletions / 10) * 100), 100),
          xpValue: 500,
          reward: "+500 XP",
        },
        {
          id: "weekly-4-days",
          title: "Foco Semanal",
          description:
            "Treine em pelo menos 4 dias diferentes dentro de uma mesma semana.",
          icon: "📅",
          unlocked: maxDaysInWeek >= 4,
          progress: Math.min(Math.round((maxDaysInWeek / 4) * 100), 100),
          xpValue: 600,
          reward: "+600 XP",
        },
        {
          id: "total-20",
          title: "Veterano da Academia",
          description: "Complete 20 treinos na plataforma.",
          icon: "🛡️",
          unlocked: totalCompletions >= 20,
          progress: Math.min(Math.round((totalCompletions / 20) * 100), 100),
          xpValue: 850,
          reward: "+850 XP",
        },
        {
          id: "streak-14",
          title: "Monstro de Ferro",
          description:
            "Alcance uma sequência de 14 dias de treinos consecutivos.",
          icon: "🦾",
          unlocked: currentStreak >= 14,
          progress: Math.min(Math.round((currentStreak / 14) * 100), 100),
          xpValue: 1000,
          reward: "+1000 XP",
        },
        {
          id: "total-30",
          title: "Mestre da Disciplina",
          description: "Complete 30 treinos na plataforma.",
          icon: "🏆",
          unlocked: totalCompletions >= 30,
          progress: Math.min(Math.round((totalCompletions / 30) * 100), 100),
          xpValue: 2000,
          reward: "+2000 XP",
        },
      ];

      const formattedAchievements: Achievement[] = rawAchievements.map(
        (ach) => ({
          ...ach,
          claimed: ach.unlocked && claimedIds.includes(ach.id),
        }),
      );

      const claimedBonusXp = formattedAchievements
        .filter((a) => a.unlocked && a.claimed)
        .reduce((acc, a) => acc + a.xpValue, 0);

      const baseXp = totalCompletions > 0 ? totalCompletions * 150 + 100 : 0;
      const totalXp = baseXp + claimedBonusXp;
      const level = Math.floor(totalXp / 1000) + 1;

      setStreakDays(currentStreak);
      setTotalWorkoutsCompleted(totalCompletions);
      setXpPoints(totalXp);
      setUserLevel(level);
      setAchievements(formattedAchievements);

      const summary: GamificationSummary = {
        streakDays: currentStreak,
        totalWorkoutsCompleted: totalCompletions,
        totalHistoryCompletions: totalCompletions,
        xpPoints: totalXp,
        userLevel: level,
        unlockedAchievements: formattedAchievements
          .filter((a) => a.unlocked)
          .map((a) => ({
            id: a.id,
            title: a.title,
            description: a.description,
            icon: a.icon,
            reward: a.reward,
            claimed: a.claimed,
          })),
      };

      localStorage.setItem(summaryStorageKey, JSON.stringify(summary));
    },
    [summaryStorageKey],
  );

  const fetchStudentGamificationData = useCallback(async () => {
    try {
      const [workoutsRes, historyRes, gamRes] = await Promise.all([
        api.get(`/api/workouts/${user.id}`),
        api.get(`/api/workouts/history/${user.id}`).catch(() => ({ data: [] })),
        api.get(`/api/gamification/${user.id}`).catch(() => ({ data: null })),
      ]);

      const workouts: Workout[] = Array.isArray(workoutsRes.data)
        ? workoutsRes.data
        : [];
      const historyEntries: HistoryEntry[] = Array.isArray(historyRes.data)
        ? historyRes.data
        : [];

      const hasServerClaimed = Array.isArray(gamRes?.data?.claimedIds);
      const claimedIds = hasServerClaimed
        ? gamRes.data.claimedIds
        : getClaimedIds();

      if (hasServerClaimed) {
        saveClaimedIds(claimedIds);
      }

      buildGamificationState(workouts, historyEntries, claimedIds);
    } catch (err) {
      console.error("Erro ao buscar dados de gamificação:", err);
      toast.error("Não foi possível carregar suas conquistas.");
    }
  }, [user.id, buildGamificationState]);

  useEffect(() => {
    if (user.id) {
      fetchStudentGamificationData();
    }
  }, [user.id, fetchStudentGamificationData]);

  const handleClaimReward = async (achievement: Achievement) => {
    if (!achievement.unlocked) {
      toast(
        "Esta conquista ainda está bloqueada! Continue treinando para desbloquear. 🚀",
        { icon: "🔒" },
      );
      return;
    }

    if (achievement.claimed) {
      toast("Você já resgatou a recompensa desta conquista!", {
        icon: "✅",
      });
      return;
    }

    if (claimingId) return;
    setClaimingId(achievement.id);

    try {
      const res = await api.post("/api/gamification/claim", {
        achievementId: achievement.id,
      });

      const updatedClaimed: string[] = Array.isArray(res?.data?.claimedIds)
        ? res.data.claimedIds
        : Array.from(new Set([...getClaimedIds(), achievement.id]));

      saveClaimedIds(updatedClaimed);

      setAchievements((prev) => {
        const nextList = prev.map((item) =>
          updatedClaimed.includes(item.id) ? { ...item, claimed: true } : item,
        );

        setXpPoints((prevXp) => {
          const nextXp = prevXp + achievement.xpValue;
          const nextLevel = Math.floor(nextXp / 1000) + 1;
          setUserLevel(nextLevel);

          try {
            const prevSummaryRaw = localStorage.getItem(summaryStorageKey);
            const prevSummary: GamificationSummary = prevSummaryRaw
              ? JSON.parse(prevSummaryRaw)
              : {
                  streakDays,
                  totalWorkoutsCompleted,
                  totalHistoryCompletions: totalWorkoutsCompleted,
                  xpPoints: prevXp,
                  userLevel: Math.floor(prevXp / 1000) + 1,
                  unlockedAchievements: [],
                };

            const updatedSummary: GamificationSummary = {
              ...prevSummary,
              xpPoints: nextXp,
              userLevel: nextLevel,
              unlockedAchievements: nextList
                .filter((a) => a.unlocked)
                .map((a) => ({
                  id: a.id,
                  title: a.title,
                  description: a.description,
                  icon: a.icon,
                  reward: a.reward,
                  claimed: a.claimed,
                })),
            };
            localStorage.setItem(
              summaryStorageKey,
              JSON.stringify(updatedSummary),
            );
          } catch {
            // ignora erro de parse
          }

          return nextXp;
        });

        return nextList;
      });

      toast.success(
        `Parabéns! Recompensa de ${achievement.reward} resgatada e broche ativado no perfil! 🎉`,
      );
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const updatedClaimed = Array.from(
          new Set([...getClaimedIds(), achievement.id]),
        );
        saveClaimedIds(updatedClaimed);
        setAchievements((prev) =>
          prev.map((item) =>
            item.id === achievement.id ? { ...item, claimed: true } : item,
          ),
        );
        setXpPoints((prevXp) => {
          const nextXp = prevXp + achievement.xpValue;
          setUserLevel(Math.floor(nextXp / 1000) + 1);
          return nextXp;
        });
        toast.success(
          `Recompensa de ${achievement.reward} resgatada localmente! 🎉`,
        );
      } else {
        console.error("Erro ao resgatar conquista:", err);
        toast.error("Não foi possível resgatar a conquista no servidor.");
      }
    } finally {
      setClaimingId(null);
    }
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-0.5 sm:px-0">
      {/* Header da Seção */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div
              className={`p-2.5 sm:p-3 rounded-2xl border shrink-0 ${
                isDarkMode
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
              }`}
            >
              <Trophy size={20} className="sm:w-[22px] sm:h-[22px]" />
            </div>
            <div className="min-w-0">
              <h3
                className={`font-['Orbitron',sans-serif] text-sm sm:text-xl font-extrabold uppercase tracking-[0.04em] leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Conquistas e{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Sequências
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Desbloqueie conquistas com seus treinos e resgate broches que
                aparecem no seu perfil.
              </p>
            </div>
          </div>

          <span
            className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            Nível {userLevel}
          </span>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-xl flex items-center gap-3.5 overflow-hidden group transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 hover:border-amber-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
              : "border-emerald-300/85 hover:border-amber-500/60 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
          }`}
        >
          <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400 shrink-0">
            <Flame size={22} />
          </div>
          <div className="min-w-0">
            <span
              className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.12em] block truncate ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Sequência Atual
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
              <span
                className={`font-mono text-xl sm:text-2xl font-extrabold ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {streakDays}
              </span>
              <span className="text-xs font-mono font-bold text-amber-400">
                {streakDays === 1 ? "dia seguido" : "dias seguidos"}
              </span>
            </div>
          </div>
        </div>

        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-xl flex items-center gap-3.5 overflow-hidden group transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 hover:border-emerald-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
              : "border-emerald-300/85 hover:border-emerald-500/60 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
          }`}
        >
          <div
            className={`p-3 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <CheckCircle size={22} />
          </div>
          <div className="min-w-0">
            <span
              className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.12em] block truncate ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Treinos Realizados
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
              <span
                className={`font-mono text-xl sm:text-2xl font-extrabold ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {totalWorkoutsCompleted}
              </span>
              <span
                className={`text-xs font-mono font-bold ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                {totalWorkoutsCompleted === 1 ? "concluído" : "concluídos"}
              </span>
            </div>
          </div>
        </div>

        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-xl flex items-center gap-3.5 overflow-hidden group transition-all duration-300 ${
            isDarkMode
              ? "border-emerald-900/75 hover:border-teal-400/45 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
              : "border-emerald-300/85 hover:border-teal-500/60 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
          }`}
        >
          <div
            className={`p-3 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-teal-500/15 border-teal-400/30 text-teal-300"
                : "bg-teal-500/15 border-teal-500/35 text-teal-700"
            }`}
          >
            <Zap size={22} />
          </div>
          <div className="min-w-0">
            <span
              className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.12em] block truncate ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Experiência (XP)
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
              <span
                className={`font-mono text-xl sm:text-2xl font-extrabold ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {xpPoints}
              </span>
              <span
                className={`text-xs font-mono font-bold ${
                  isDarkMode ? "text-teal-300" : "text-teal-700"
                }`}
              >
                Nível {userLevel} ⚡
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Conquistas / Broches */}
      <div className="space-y-4">
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between border-b pb-2.5 gap-1 ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <div className="flex items-center gap-2">
            <Award
              size={17}
              className={isDarkMode ? "text-emerald-300" : "text-emerald-700"}
            />
            <h4
              className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.1em] ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              Broches & Conquistas
            </h4>
          </div>
          <span
            className={`text-xs font-mono font-bold ${
              isDarkMode ? "text-emerald-300" : "text-emerald-800"
            }`}
          >
            {achievements.filter((a) => a.unlocked).length} de{" "}
            {achievements.length} desbloqueadas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              style={panelShellStyle}
              className={`relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-xl transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                ach.unlocked
                  ? isDarkMode
                    ? "border-emerald-400/50 shadow-[0_14px_34px_rgba(16,185,129,0.16)] hover:border-emerald-300"
                    : "border-emerald-500/80 shadow-[0_12px_28px_rgba(16,185,129,0.14)] hover:border-emerald-600"
                  : isDarkMode
                    ? "border-emerald-950/80 opacity-75"
                    : "border-emerald-200/80 opacity-80"
              }`}
            >
              {ach.unlocked && (
                <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
              )}

              <div>
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border shrink-0 ${
                      ach.unlocked
                        ? isDarkMode
                          ? "bg-emerald-500/15 border-emerald-400/35 shadow-[0_0_18px_rgba(16,185,129,0.2)]"
                          : "bg-emerald-500/15 border-emerald-500/35"
                        : isDarkMode
                          ? "bg-black/45 border-emerald-950 text-zinc-500 grayscale"
                          : "bg-white/70 border-emerald-200 text-zinc-400 grayscale"
                    }`}
                  >
                    {ach.icon}
                  </div>

                  {ach.unlocked ? (
                    <span
                      className={`font-['Orbitron',sans-serif] text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border flex items-center gap-1 shrink-0 ${
                        isDarkMode
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                          : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                      }`}
                    >
                      <ShieldCheck size={12} />{" "}
                      {ach.claimed ? "No Perfil" : "Conquistado"}
                    </span>
                  ) : (
                    <span
                      className={`font-['Orbitron',sans-serif] text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border flex items-center gap-1 shrink-0 ${
                        isDarkMode
                          ? "bg-black/45 text-zinc-400 border-emerald-950"
                          : "bg-white/80 text-[#3a5246] border-emerald-200"
                      }`}
                    >
                      <Lock size={11} /> Bloqueado
                    </span>
                  )}
                </div>

                <h5
                  className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.03em] mb-1 leading-snug ${
                    isDarkMode ? "text-white" : "text-[#0a1912]"
                  }`}
                >
                  {ach.title}
                </h5>
                <p
                  className={`text-xs leading-relaxed mb-4 ${
                    isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                  }`}
                >
                  {ach.description}
                </p>
              </div>

              <div
                className={`pt-3 border-t flex flex-col gap-2 ${
                  isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
                }`}
              >
                {!ach.unlocked ? (
                  <div className="space-y-1.5">
                    <div
                      className={`flex justify-between text-[11px] font-mono font-bold ${
                        isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                      }`}
                    >
                      <span>Progresso</span>
                      <span>{ach.progress}%</span>
                    </div>
                    <div
                      className={`w-full h-2 rounded-full overflow-hidden border ${
                        isDarkMode
                          ? "bg-black/50 border-emerald-950"
                          : "bg-white/80 border-emerald-200"
                      }`}
                    >
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${ach.progress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span
                      className={`font-mono font-bold px-2.5 py-1 rounded-lg border shrink-0 ${
                        isDarkMode
                          ? "text-teal-300 bg-teal-500/15 border-teal-400/30"
                          : "text-teal-800 bg-teal-500/15 border-teal-500/30"
                      }`}
                    >
                      {ach.reward}
                    </span>

                    <button
                      type="button"
                      disabled={claimingId === ach.id}
                      onClick={() => handleClaimReward(ach)}
                      className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 active:scale-95 disabled:opacity-60 ${
                        ach.claimed
                          ? isDarkMode
                            ? "bg-black/45 text-emerald-300 border border-emerald-500/35"
                            : "bg-white/90 text-emerald-800 border border-emerald-300"
                          : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_16px_rgba(16,185,129,0.28)]"
                      }`}
                    >
                      {claimingId === ach.id
                        ? "Salvando..."
                        : ach.claimed
                          ? "Resgatado ✓"
                          : "Resgatar"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
