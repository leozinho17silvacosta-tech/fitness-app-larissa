import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import {
  Edit3,
  Check,
  X,
  Target,
  Heart,
  Upload,
  Trash2,
  User,
  Sparkles,
  AtSign,
  ShieldCheck,
  Loader2,
  Award,
  Flame,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";

interface UnlockedBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  reward: string;
  claimed: boolean;
}

interface GamificationProfileSummary {
  streakDays: number;
  totalWorkoutsCompleted: number;
  totalHistoryCompletions: number;
  xpPoints: number;
  userLevel: number;
  unlockedAchievements: UnlockedBadge[];
}

const compressImage = (
  file: File,
  maxWidth = 400,
  quality = 0.7,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

const goalOptions = [
  {
    value: "Ganho de massa muscular",
    subtitle: "Hipertrofia e evolução de cargas",
    icon: Target,
  },
  {
    value: "Emagrecimento",
    subtitle: "Definição e gasto calórico",
    icon: Sparkles,
  },
  {
    value: "Saúde e Estética",
    subtitle: "Composição corporal e bem-estar",
    icon: Heart,
  },
  {
    value: "Condicionamento Físico",
    subtitle: "Resistência, fôlego e performance",
    icon: ShieldCheck,
  },
];

const parseGoals = (goalString: string): string[] =>
  goalString
    ? goalString
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean)
    : [];

function toDayKey(dateInput?: string): string | null {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

export default function StudentProfile() {
  const [profile, setProfile] = useState({
    name: "",
    nickname: "",
    bio: "",
    goal: "",
    hobbies: "",
    avatar_url: "",
  });

  const [gamification, setGamification] =
    useState<GamificationProfileSummary | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  const storedUser = JSON.parse(
    localStorage.getItem("@FitnessApp:user") || "{}",
  );
  const userId = storedUser?.id || "default";
  const summaryStorageKey = `@FitnessApp:gamificationSummary:${userId}`;
  const claimedStorageKey = `@FitnessApp:claimedAchievements:${userId}`;

  const loadGamificationBadges = useCallback(async () => {
    try {
      const savedSummaryRaw = localStorage.getItem(summaryStorageKey);
      if (savedSummaryRaw) {
        const parsed = JSON.parse(savedSummaryRaw);
        setGamification(parsed);
        return;
      }

      if (!storedUser?.id) return;

      const [workoutsRes, historyRes] = await Promise.all([
        api.get(`/api/workouts/${storedUser.id}`).catch(() => ({ data: [] })),
        api
          .get(`/api/workouts/history/${storedUser.id}`)
          .catch(() => ({ data: [] })),
      ]);

      const workouts = Array.isArray(workoutsRes.data) ? workoutsRes.data : [];
      const historyEntries = Array.isArray(historyRes.data)
        ? historyRes.data
        : [];

      const currentCompleted = workouts.filter((w: any) => w.completed).length;
      const totalCompletions =
        historyEntries.length > 0 ? historyEntries.length : currentCompleted;

      const historyDates = historyEntries.map(
        (h: any) => h.completedAt || h.completed_at,
      );
      const fallbackDates = workouts
        .filter((w: any) => w.completed)
        .map((w: any) => w.updatedAt || w.created_at);

      const currentStreak = calculateStreakFromDates(
        historyDates.length > 0 ? historyDates : fallbackDates,
      );

      const hasWeekendWorkout = historyDates.some((ds: string | undefined) => {
        if (!ds) return false;
        const d = new Date(ds);
        if (Number.isNaN(d.getTime())) return false;
        const dayOfWeek = d.getDay();
        return dayOfWeek === 0 || dayOfWeek === 6;
      });

      const claimedIdsRaw = localStorage.getItem(claimedStorageKey);
      const claimedIds: string[] = claimedIdsRaw
        ? JSON.parse(claimedIdsRaw)
        : [];

      const candidates = [
        {
          id: "first-workout",
          title: "Primeiro Passo",
          description:
            "Conclua o seu primeiro treino cadastrado na plataforma.",
          icon: "🎯",
          unlocked: totalCompletions >= 1,
          xpValue: 100,
          reward: "+100 XP",
        },
        {
          id: "streak-5",
          title: "Consistência de Aço",
          description: "Mantenha uma sequência de 5 dias seguidos de treinos.",
          icon: "🔥",
          unlocked: currentStreak >= 5,
          xpValue: 300,
          reward: "+300 XP",
        },
        {
          id: "total-10",
          title: "Resistência Extrema",
          description: "Complete 10 treinos no histórico.",
          icon: "⚡",
          unlocked: totalCompletions >= 10,
          xpValue: 500,
          reward: "+500 XP",
        },
        {
          id: "streak-14",
          title: "Monstro de Ferro",
          description:
            "Alcance uma sequência de 14 dias de treinos consecutivos.",
          icon: "🦾",
          unlocked: currentStreak >= 14,
          xpValue: 1000,
          reward: "+1000 XP",
        },
        {
          id: "total-30",
          title: "Mestre da Disciplina",
          description: "Complete 30 treinos na plataforma.",
          icon: "🏆",
          unlocked: totalCompletions >= 30,
          xpValue: 2000,
          reward: "+2000 XP",
        },
        {
          id: "weekend-warrior",
          title: "Fim de Semana Ativo",
          description: "Realize pelo menos um treino no sábado ou domingo.",
          icon: "⭐",
          unlocked: hasWeekendWorkout,
          xpValue: 400,
          reward: "+400 XP",
        },
      ];

      const unlockedAchievements: UnlockedBadge[] = candidates
        .filter((c) => c.unlocked)
        .map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          icon: c.icon,
          reward: c.reward,
          claimed: claimedIds.includes(c.id),
        }));

      const claimedBonusXp = candidates
        .filter((c) => c.unlocked && claimedIds.includes(c.id))
        .reduce((acc, c) => acc + c.xpValue, 0);

      const baseXp = totalCompletions > 0 ? totalCompletions * 150 + 100 : 0;
      const totalXp = baseXp + claimedBonusXp;
      const level = Math.floor(totalXp / 1000) + 1;

      const builtSummary: GamificationProfileSummary = {
        streakDays: currentStreak,
        totalWorkoutsCompleted: totalCompletions,
        totalHistoryCompletions: totalCompletions,
        xpPoints: totalXp,
        userLevel: level,
        unlockedAchievements,
      };

      setGamification(builtSummary);
      localStorage.setItem(summaryStorageKey, JSON.stringify(builtSummary));
    } catch (err) {
      console.error("Erro ao carregar broches no perfil:", err);
    }
  }, [claimedStorageKey, storedUser?.id, summaryStorageKey]);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/auth/profile");
      setProfile({
        name: res.data.name || "",
        nickname: res.data.nickname || "",
        bio: res.data.bio || "",
        goal: res.data.goal || "Ganho de massa muscular",
        hobbies: res.data.hobbies || "",
        avatar_url: res.data.avatar_url || "",
      });
    } catch (err) {
      console.error("Erro ao buscar perfil:", err);
      toast.error("Erro ao carregar dados do perfil.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
    loadGamificationBadges();
  }, [fetchProfile, loadGamificationBadges]);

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

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        toast.loading("Otimizando imagem...", { id: "compressing" });
        const compressedBase64 = await compressImage(file, 400, 0.7);
        setProfile((prev) => ({
          ...prev,
          avatar_url: compressedBase64,
        }));
        toast.dismiss("compressing");
        toast.success("Foto pronta para envio!");
      } catch (error) {
        console.error("Erro ao comprimir imagem:", error);
        toast.dismiss("compressing");
        toast.error("Erro ao processar a imagem.");
      }
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((prev) => ({ ...prev, avatar_url: "" }));
  };

  const selectedGoals = parseGoals(profile.goal);

  const handleToggleGoal = (goalValue: string) => {
    setProfile((prev) => {
      const current = parseGoals(prev.goal);
      const exists = current.includes(goalValue);

      let next: string[];
      if (exists) {
        if (current.length === 1) {
          toast.error("Selecione pelo menos um objetivo de treino.");
          return prev;
        }
        next = current.filter((g) => g !== goalValue);
      } else {
        next = [...current, goalValue];
      }

      return { ...prev, goal: next.join(", ") };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const res = await api.put("/api/auth/profile", profile);
      toast.success(res.data.message || "Atualizado com sucesso!");
      setIsEditing(false);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      toast.error("Erro ao salvar alterações.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-2 sm:px-4 py-12 flex flex-col items-center justify-center gap-3">
        <Loader2
          className={`w-7 h-7 animate-spin ${
            isDarkMode ? "text-emerald-400" : "text-emerald-700"
          }`}
        />
        <span
          className={`font-['Orbitron',sans-serif] text-xs uppercase tracking-[0.18em] ${
            isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
          }`}
        >
          Sincronizando perfil...
        </span>
      </div>
    );
  }

  const hobbiesList = profile.hobbies
    ? profile.hobbies
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean)
    : [];

  const badges = gamification?.unlockedAchievements || [];

  const fieldBaseClass = `w-full border rounded-xl py-2.5 sm:py-3 px-3.5 text-sm transition-all duration-300 focus:outline-none backdrop-blur-sm ${
    isDarkMode
      ? "bg-black/55 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(74,222,128,0.18)]"
      : "bg-white/90 text-[#0a1912] placeholder-zinc-400 border-emerald-300/90 focus:border-emerald-600 focus:shadow-[0_0_18px_rgba(16,185,129,0.16)]"
  }`;

  const labelBaseClass = `flex items-center gap-1.5 text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.12em] ${
    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
  }`;

  return (
    <div className="max-w-3xl mx-auto px-1 sm:px-2 py-2 sm:py-4 space-y-5">
      {/* Card Principal Futurista com Fade + Spotlight */}
      <div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHoveringCard(true)}
        onMouseLeave={() => setIsHoveringCard(false)}
        className={`group relative rounded-2xl sm:rounded-3xl p-[1px] transition-all duration-500 ${
          isDarkMode
            ? "bg-gradient-to-b from-emerald-500/45 via-[#1f2e24]/80 to-black shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
            : "bg-gradient-to-b from-emerald-400/70 via-emerald-200 to-white shadow-[0_18px_45px_rgba(16,185,129,0.16)]"
        }`}
      >
        <div
          style={{
            background: isDarkMode
              ? "linear-gradient(155deg, #1b2a20 0%, #101913 48%, #070908 100%)"
              : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 48%, #f7fcfa 100%)",
          }}
          className="relative rounded-[15px] sm:rounded-[23px] overflow-hidden backdrop-blur-2xl"
        >
          {/* Spotlight que segue o cursor */}
          <div
            className="pointer-events-none absolute -inset-px rounded-[15px] sm:rounded-[23px] transition-opacity duration-300 z-10"
            style={{
              opacity: isHoveringCard ? 1 : 0,
              background: isDarkMode
                ? `radial-gradient(480px circle at ${mousePos.x}px ${mousePos.y}px, rgba(74, 222, 128, 0.12), transparent 48%)`
                : `radial-gradient(480px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.16), transparent 48%)`,
            }}
          />

          {/* Linha de Energia Superior */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-20" />

          {/* Banner Dinâmico */}
          <div className="h-32 sm:h-44 relative overflow-hidden">
            <img
              src={
                isDarkMode ? "/bannerlari-dark.png" : "/bannerlari-light.png"
              }
              alt="Capa do Perfil"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            {/* Gradiente de integração com o card */}
            <div
              className={`absolute inset-0 ${
                isDarkMode
                  ? "bg-gradient-to-t from-[#131d16] via-black/25 to-black/20"
                  : "bg-gradient-to-t from-[#d9f7e8] via-black/15 to-transparent"
              }`}
            />

            {/* Badge discreta de Perfil Ativo */}
            <div
              className={`absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md z-20 ${
                isDarkMode
                  ? "bg-black/55 border-emerald-400/35 text-emerald-300"
                  : "bg-white/85 border-emerald-500/40 text-emerald-800"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
                Atleta Ativo
              </span>
            </div>

            {/* Botão Editar / Cancelar */}
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className={`absolute top-3 right-3 sm:top-4 sm:right-4 px-3.5 py-2 rounded-xl border backdrop-blur-md transition-all duration-300 cursor-pointer shadow-lg flex items-center gap-1.5 font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider z-20 active:scale-95 ${
                isEditing
                  ? "bg-rose-600/90 hover:bg-rose-500 border-rose-400/60 text-white"
                  : isDarkMode
                    ? "bg-black/65 hover:bg-emerald-950/90 border-emerald-400/40 text-emerald-200 hover:border-emerald-300"
                    : "bg-white/90 hover:bg-emerald-600 border-emerald-400/60 text-emerald-900 hover:text-white"
              }`}
            >
              {isEditing ? <X size={14} /> : <Edit3 size={14} />}
              <span>{isEditing ? "Cancelar" : "Editar Perfil"}</span>
            </button>
          </div>

          {/* Conteúdo Principal */}
          <div className="px-4 sm:px-7 pb-6 sm:pb-8 relative z-20">
            {/* Avatar com Anel Orbital Luminoso */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-12 sm:-mt-16 mb-5">
              <div className="relative inline-block w-fit">
                {/* Halo Orbital */}
                <div
                  className={`absolute -inset-1 rounded-full blur-[3px] transition-opacity duration-300 ${
                    isDarkMode
                      ? "bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-300 opacity-80"
                      : "bg-gradient-to-tr from-emerald-600 via-teal-400 to-emerald-500 opacity-75"
                  }`}
                />

                <div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 shadow-xl flex items-center justify-center group/avatar cursor-pointer ${
                    isDarkMode
                      ? "border-[#121a15] bg-[#1c2821]"
                      : "border-[#ecfdf5] bg-[#d6e9e0]"
                  }`}
                  onMouseEnter={() => setIsHoveringAvatar(true)}
                  onMouseLeave={() => setIsHoveringAvatar(false)}
                >
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt="Avatar"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover/avatar:scale-105"
                    />
                  ) : (
                    <span
                      className={`font-['Orbitron',sans-serif] text-3xl sm:text-4xl font-black ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-800"
                      }`}
                    >
                      {profile.name
                        ? profile.name.charAt(0).toUpperCase()
                        : "U"}
                    </span>
                  )}

                  {/* Overlay Upload */}
                  <label
                    className={`absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center text-white transition-opacity duration-200 cursor-pointer rounded-full ${
                      isHoveringAvatar ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <Upload size={18} className="mb-1 text-emerald-400" />
                    <span className="text-[9px] font-['Orbitron',sans-serif] font-bold uppercase tracking-wider text-center px-2 leading-tight">
                      Alterar Foto
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Botão Remover Foto */}
                {profile.avatar_url && isHoveringAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    title="Remover foto"
                    className="absolute top-0 right-0 bg-rose-600 hover:bg-rose-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white/80 z-30 transition-all cursor-pointer active:scale-90"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              {!isEditing && gamification && (
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider ${
                      isDarkMode
                        ? "bg-amber-500/15 border-amber-400/35 text-amber-300"
                        : "bg-amber-50 border-amber-300 text-amber-800"
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{gamification.streakDays}d streak</span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider ${
                      isDarkMode
                        ? "bg-teal-500/15 border-teal-400/35 text-teal-300"
                        : "bg-teal-50 border-teal-300 text-teal-800"
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      Nv. {gamification.userLevel} · {gamification.xpPoints} XP
                    </span>
                  </span>
                </div>
              )}
            </div>

            {!isEditing ? (
              /* MODO VISUALIZAÇÃO */
              <div className="space-y-5">
                {/* Nome e Apelido */}
                <div className="space-y-1">
                  {profile.nickname ? (
                    <>
                      <h2
                        className={`font-['Orbitron',sans-serif] text-xl sm:text-2xl font-extrabold uppercase tracking-[0.04em] leading-tight break-words ${
                          isDarkMode
                            ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                            : "text-[#0a1912]"
                        }`}
                      >
                        {profile.nickname}
                      </h2>
                      <p
                        className={`inline-flex items-center gap-1 text-xs sm:text-sm font-medium break-words ${
                          isDarkMode
                            ? "text-emerald-300/90"
                            : "text-emerald-800"
                        }`}
                      >
                        <AtSign className="w-3.5 h-3.5" />
                        <span>{profile.name}</span>
                      </p>
                    </>
                  ) : (
                    <h2
                      className={`font-['Orbitron',sans-serif] text-xl sm:text-2xl font-extrabold uppercase tracking-[0.04em] break-words ${
                        isDarkMode
                          ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                          : "text-[#0a1912]"
                      }`}
                    >
                      {profile.name}
                    </h2>
                  )}
                </div>

                {/* Broches & Conquistas */}
                <div
                  className={`relative rounded-2xl border p-4 sm:p-5 overflow-hidden transition-all duration-300 ${
                    isDarkMode
                      ? "bg-black/45 border-emerald-900/75"
                      : "bg-white/85 border-emerald-200/90 shadow-xs"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className={labelBaseClass}>
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Broches & Conquistas ({badges.length})</span>
                    </span>

                    {gamification && (
                      <span
                        className={`text-[10px] font-mono font-bold ${
                          isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                        }`}
                      >
                        {gamification.totalHistoryCompletions} treinos no
                        histórico
                      </span>
                    )}
                  </div>

                  {badges.length === 0 ? (
                    <p
                      className={`text-xs italic leading-relaxed ${
                        isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                      }`}
                    >
                      Nenhum broche desbloqueado ainda. Conclua treinos na aba
                      de Conquistas para ganhar medalhas no seu perfil.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {badges.map((badge) => (
                        <div
                          key={badge.id}
                          title={badge.description}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                            isDarkMode
                              ? "bg-emerald-950/45 border-emerald-500/35 hover:border-emerald-400/70"
                              : "bg-emerald-50/80 border-emerald-300/90 hover:border-emerald-500"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl border shrink-0 ${
                              isDarkMode
                                ? "bg-black/50 border-emerald-400/30"
                                : "bg-white border-emerald-300"
                            }`}
                          >
                            {badge.icon}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${
                                isDarkMode ? "text-white" : "text-[#0a1912]"
                              }`}
                            >
                              {badge.title}
                            </p>
                            <p
                              className={`text-[10px] font-mono font-bold mt-0.5 truncate ${
                                badge.claimed
                                  ? isDarkMode
                                    ? "text-emerald-300"
                                    : "text-emerald-700"
                                  : isDarkMode
                                    ? "text-teal-300"
                                    : "text-teal-700"
                              }`}
                            >
                              {badge.reward}{" "}
                              {badge.claimed ? "· Resgatado" : "· Desbloqueado"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bio */}
                <div
                  className={`relative rounded-2xl border p-4 sm:p-5 overflow-hidden ${
                    isDarkMode
                      ? "bg-black/45 border-emerald-900/75"
                      : "bg-white/85 border-emerald-200/90 shadow-xs"
                  }`}
                >
                  <span
                    className={`block text-[10px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.14em] mb-1.5 ${
                      isDarkMode ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  >
                    Sobre Mim
                  </span>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed break-words ${
                      isDarkMode ? "text-zinc-200" : "text-[#1d3128]"
                    }`}
                  >
                    {profile.bio || "Nenhuma biografia informada ainda."}
                  </p>
                </div>

                {/* Grid Objetivos & Hobbies */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {selectedGoals.length > 0 && (
                    <div
                      className={`rounded-2xl border p-4 flex items-start gap-3 transition-all duration-300 ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/60"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-400 shadow-xs"
                      }`}
                    >
                      <span
                        className={`p-2.5 rounded-xl border shrink-0 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                        }`}
                      >
                        <Target size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-[10px] font-mono font-bold uppercase tracking-[0.18em] mb-2 ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
                          {selectedGoals.length > 1
                            ? "Objetivos Principais"
                            : "Objetivo Principal"}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedGoals.map((goalItem) => (
                            <span
                              key={goalItem}
                              className={`font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                                isDarkMode
                                  ? "bg-emerald-950/80 border-emerald-400/35 text-emerald-200"
                                  : "bg-emerald-50 border-emerald-300 text-emerald-800"
                              }`}
                            >
                              {goalItem}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {hobbiesList.length > 0 && (
                    <div
                      className={`rounded-2xl border p-4 flex items-start gap-3 transition-all duration-300 ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/60"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-400 shadow-xs"
                      }`}
                    >
                      <span
                        className={`p-2.5 rounded-xl border shrink-0 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                        }`}
                      >
                        <Heart size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-[10px] font-mono font-bold uppercase tracking-[0.18em] mb-2 ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
                          Interesses & Hobbies
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {hobbiesList.map((hobby, index) => (
                            <span
                              key={index}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                                isDarkMode
                                  ? "bg-emerald-950/80 border-emerald-500/35 text-emerald-200"
                                  : "bg-emerald-50 border-emerald-300/80 text-emerald-800"
                              }`}
                            >
                              {hobby}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* MODO EDIÇÃO */
              <form
                onSubmit={handleSave}
                className="space-y-4 sm:space-y-5 pt-1"
              >
                <div
                  className={`flex items-center gap-2 pb-3 border-b ${
                    isDarkMode
                      ? "border-emerald-900/70"
                      : "border-emerald-200/90"
                  }`}
                >
                  <User
                    className={`w-4 h-4 ${
                      isDarkMode ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  />
                  <h3
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.12em] ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    Configurações do Perfil
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>
                      Nome Real (Fixo do Login)
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      disabled
                      className={`w-full border rounded-xl py-2.5 sm:py-3 px-3.5 text-sm cursor-not-allowed opacity-70 ${
                        isDarkMode
                          ? "bg-black/30 border-emerald-950 text-zinc-400"
                          : "bg-[#d6e9e0]/60 border-emerald-200 text-[#3a5246]"
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>
                      Apelido em Destaque (Opcional)
                    </label>
                    <input
                      type="text"
                      value={profile.nickname}
                      onChange={(e) =>
                        setProfile({ ...profile, nickname: e.target.value })
                      }
                      placeholder="Ex: Leozin Fitness"
                      className={fieldBaseClass}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelBaseClass}>Sobre Mim / Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    className={`${fieldBaseClass} resize-none`}
                    placeholder="Escreva algo sobre você, sua rotina ou motivação..."
                  />
                </div>

                {/* Seletor Múltiplo Estilizado de Objetivos de Treino */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className={labelBaseClass}>
                      <Target className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Objetivos de Treino</span>
                    </label>
                    <span
                      className={`text-[9px] sm:text-[10px] font-mono uppercase tracking-wider ${
                        isDarkMode ? "text-emerald-400" : "text-emerald-700"
                      }`}
                    >
                      {selectedGoals.length}{" "}
                      {selectedGoals.length === 1
                        ? "selecionado"
                        : "selecionados"}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Objetivos de treino"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                  >
                    {goalOptions.map((goalOption) => {
                      const GoalIcon = goalOption.icon;
                      const isSelected = selectedGoals.includes(
                        goalOption.value,
                      );

                      return (
                        <button
                          key={goalOption.value}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleToggleGoal(goalOption.value)}
                          className={`group/goal relative flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                            isSelected
                              ? isDarkMode
                                ? "bg-emerald-950/85 border-emerald-400 text-white shadow-[0_0_20px_rgba(52,211,153,0.22)] -translate-y-0.5"
                                : "bg-white border-emerald-600 text-[#0a1912] shadow-[0_8px_20px_rgba(16,185,129,0.18)] -translate-y-0.5"
                              : isDarkMode
                                ? "bg-black/45 border-emerald-950/90 text-zinc-300 hover:border-emerald-700/80 hover:bg-emerald-950/35"
                                : "bg-white/70 border-emerald-200/90 text-[#24382f] hover:border-emerald-400 hover:bg-white/95"
                          }`}
                        >
                          {isSelected && (
                            <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400" />
                          )}

                          <span
                            className={`p-2 rounded-lg border shrink-0 mt-0.5 transition-colors ${
                              isSelected
                                ? isDarkMode
                                  ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
                                : isDarkMode
                                  ? "bg-zinc-900/90 border-emerald-950 text-zinc-400 group-hover/goal:text-emerald-300"
                                  : "bg-emerald-50 border-emerald-200 text-[#3a5246] group-hover/goal:text-emerald-700"
                            }`}
                          >
                            <GoalIcon className="w-4 h-4" />
                          </span>

                          <div className="min-w-0 flex-1 pr-5">
                            <div className="font-['Orbitron',sans-serif] text-[11px] font-bold uppercase tracking-wider leading-snug">
                              {goalOption.value}
                            </div>
                            <div
                              className={`text-[11px] mt-0.5 leading-snug ${
                                isSelected
                                  ? isDarkMode
                                    ? "text-emerald-200/90"
                                    : "text-[#3a5246]"
                                  : isDarkMode
                                    ? "text-zinc-400"
                                    : "text-[#4c695b]"
                              }`}
                            >
                              {goalOption.subtitle}
                            </div>
                          </div>

                          <span
                            className={`absolute top-2.5 right-2.5 w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-emerald-500 border-emerald-400 text-white"
                                : isDarkMode
                                  ? "border-emerald-900/80 bg-black/40"
                                  : "border-emerald-300 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <Check className="w-3 h-3 stroke-[3]" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelBaseClass}>
                    Hobbies (separados por vírgula)
                  </label>
                  <input
                    type="text"
                    value={profile.hobbies}
                    onChange={(e) =>
                      setProfile({ ...profile, hobbies: e.target.value })
                    }
                    placeholder="Futebol, Corrida, Culinária"
                    className={fieldBaseClass}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="group/btn relative w-full sm:flex-1 overflow-hidden rounded-xl py-3 sm:py-3.5 px-5 font-['Orbitron',sans-serif] font-bold tracking-[0.12em] text-xs uppercase text-white bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 shadow-[0_0_22px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    <span className="relative flex items-center gap-2">
                      {isSaving ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <>
                          <Check size={15} />
                          <span>Salvar Alterações</span>
                        </>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className={`w-full sm:w-auto px-5 py-3 sm:py-3.5 border rounded-xl font-['Orbitron',sans-serif] font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/80 text-zinc-200 hover:border-emerald-500/60"
                        : "bg-white/85 border-emerald-300 text-[#0a1912] hover:border-emerald-600"
                    }`}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
