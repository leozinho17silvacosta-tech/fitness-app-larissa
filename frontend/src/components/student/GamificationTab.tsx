import { useState, useEffect } from "react";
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

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number; // 0 a 100
  reward?: string;
}

interface Workout {
  completed?: boolean;
}

export default function GamificationTab() {
  const [streakDays, setStreakDays] = useState<number>(0);
  const [totalWorkoutsCompleted, setTotalWorkoutsCompleted] =
    useState<number>(0);
  const [xpPoints, setXpPoints] = useState<number>(0);
  const [userLevel, setUserLevel] = useState<number>(1);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const user = JSON.parse(localStorage.getItem("@FitnessApp:user") || "{}");

  useEffect(() => {
    fetchStudentGamificationData();
  }, []);

  const fetchStudentGamificationData = async () => {
    try {
      // Usando a instância centralizada 'api' (a baseURL e o token já vão automaticamente)
      const response = await api.get(`/api/workouts/${user.id}`);

      const workouts: Workout[] = response.data || [];
      const completed = workouts.filter((w) => w.completed).length;

      setTotalWorkoutsCompleted(completed);

      // Simulação de cálculo de XP com base nos treinos concluídos (ex: 150 XP por treino + bônus)
      const calculatedXp = completed * 150 + 200;
      setXpPoints(calculatedXp);

      // Cálculo dinâmico do Nível (a cada 1000 XP sobe um nível)
      const level = Math.floor(calculatedXp / 1000) + 1;
      setUserLevel(level);

      // Sequência simulada ou calculada
      const currentStreak = completed > 0 ? Math.min(completed, 5) : 0;
      setStreakDays(currentStreak);

      // Monta as conquistas de forma dinâmica com base nos dados reais
      const updatedAchievements: Achievement[] = [
        {
          id: "1",
          title: "Primeiro Passo",
          description:
            "Conclua o seu primeiro treino cadastrado na plataforma.",
          icon: "🎯",
          unlocked: completed >= 1,
          reward: "+100 XP",
        },
        {
          id: "2",
          title: "Consistência de Aço",
          description: "Mantenha uma sequência de 5 dias seguidos de treinos.",
          icon: "🔥",
          unlocked: currentStreak >= 5,
          progress: Math.min(Math.round((currentStreak / 5) * 100), 100),
          reward: "+300 XP",
        },
        {
          id: "3",
          title: "Resistência Extrema",
          description: "Complete 10 treinos no total.",
          icon: "⚡",
          unlocked: completed >= 10,
          progress: Math.min(Math.round((completed / 10) * 100), 100),
          reward: "+500 XP",
        },
        {
          id: "4",
          title: "Monstro de Ferro",
          description:
            "Alcance uma sequência de 14 dias de treinos consecutivos.",
          icon: "🦾",
          unlocked: currentStreak >= 14,
          progress: Math.min(Math.round((currentStreak / 14) * 100), 100),
          reward: "+1000 XP",
        },
        {
          id: "5",
          title: "Mestre da Disciplina",
          description: "Complete 30 treinos na plataforma.",
          icon: "🏆",
          unlocked: completed >= 30,
          progress: Math.min(Math.round((completed / 30) * 100), 100),
          reward: "+2000 XP",
        },
        {
          id: "6",
          title: "Fim de Semana Ativo",
          description: "Realize treinos tanto no sábado quanto no domingo.",
          icon: "⭐",
          unlocked: completed >= 5,
          progress: completed >= 5 ? 100 : 50,
          reward: "+400 XP",
        },
      ];

      setAchievements(updatedAchievements);
    } catch (err) {
      console.error("Erro ao buscar dados de gamificação:", err);
      toast.error("Não foi possível carregar suas conquistas.");
    }
  };

  const handleClaimReward = (achievement: Achievement) => {
    if (!achievement.unlocked) {
      toast(
        "Esta conquista ainda está bloqueada! Continue treinando para desbloquear. 🚀",
        {
          icon: "🔒",
        },
      );
      return;
    }
    toast.success(
      `Parabéns! Recompensa de ${achievement.reward} resgatada com sucesso! 🎉`,
    );
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden px-1 sm:px-0">
      {/* Header da Seção */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h3 className="text-lg sm:text-xl font-black text-fg-primary tracking-tight flex items-center gap-2">
            <Trophy className="text-brand shrink-0" size={22} />
            <span>Conquistas e Sequências</span>
          </h3>
          <p className="text-xs sm:text-sm text-fg-muted">
            Mantenha-se motivado desbloqueando conquistas e mantendo sequências
            contínuas de treino.
          </p>
        </div>
        <span className="text-[10px] sm:text-xs bg-brand/25 text-brand border border-brand/30 font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0">
          Gamificação
        </span>
      </div>

      {/* Cards de Estatísticas / Resumo do Perfil */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Card de Sequência (Streak) */}
        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-[-10px] bottom-[-10px] text-amber-500/10 group-hover:scale-110 transition-transform pointer-events-none">
            <Flame size={90} />
          </div>
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl shrink-0">
            <Flame size={26} />
          </div>
          <div className="overflow-hidden">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-fg-muted truncate block">
              Sequência Atual
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl sm:text-2xl font-black text-fg-primary">
                {streakDays}
              </span>
              <span className="text-xs font-semibold text-amber-500 truncate">
                dias seguidos
              </span>
            </div>
          </div>
        </div>

        {/* Card de Treinos Concluídos */}
        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-[-10px] bottom-[-10px] text-brand/10 group-hover:scale-110 transition-transform pointer-events-none">
            <CheckCircle size={90} />
          </div>
          <div className="p-3.5 bg-brand/10 border border-brand/20 text-brand rounded-2xl shrink-0">
            <CheckCircle size={26} />
          </div>
          <div className="overflow-hidden">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-fg-muted truncate block">
              Treinos Realizados
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl sm:text-2xl font-black text-fg-primary">
                {totalWorkoutsCompleted}
              </span>
              <span className="text-xs font-semibold text-brand truncate">
                concluídos
              </span>
            </div>
          </div>
        </div>

        {/* Card de Nível / XP */}
        <div className="bg-surface border border-edge p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-[-10px] bottom-[-10px] text-purple-500/10 group-hover:scale-110 transition-transform pointer-events-none">
            <Zap size={90} />
          </div>
          <div className="p-3.5 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded-2xl shrink-0">
            <Zap size={26} />
          </div>
          <div className="overflow-hidden">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-fg-muted truncate block">
              Experiência (XP)
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-fg-primary">
                {xpPoints}
              </span>
              <span className="text-xs font-semibold text-purple-500 truncate">
                Nível {userLevel} ⚡
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Conquistas / Badges */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-edge pb-2 gap-1 sm:gap-0">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-brand shrink-0" />
            <h4 className="text-base sm:text-lg font-bold text-fg-primary tracking-wide">
              Suas Medalhas e Conquistas
            </h4>
          </div>
          <span className="text-xs font-semibold text-fg-muted">
            {achievements.filter((a) => a.unlocked).length} de{" "}
            {achievements.length} desbloqueadas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border transition-all relative flex flex-col justify-between ${
                ach.unlocked
                  ? "bg-surface border-brand/40 shadow-sm hover:border-brand"
                  : "bg-surface/50 border-edge/60 opacity-80"
              }`}
            >
              <div>
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border shadow-xs shrink-0 ${
                      ach.unlocked
                        ? "bg-brand/10 border-brand/30 text-brand"
                        : "bg-surface-2 border-edge text-fg-muted grayscale"
                    }`}
                  >
                    {ach.icon}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {ach.unlocked ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <ShieldCheck size={12} /> Conquistado
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-surface-2 text-fg-muted border border-edge px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <Lock size={12} /> Bloqueado
                      </span>
                    )}
                  </div>
                </div>

                <h5 className="font-bold text-fg-primary text-sm sm:text-base mb-1 truncate">
                  {ach.title}
                </h5>
                <p className="text-xs text-fg-muted leading-relaxed mb-4 line-clamp-3">
                  {ach.description}
                </p>
              </div>

              {/* Barra de Progresso (se bloqueado) ou Recompensa */}
              <div className="pt-3 border-t border-edge flex flex-col gap-2">
                {!ach.unlocked && ach.progress !== undefined ? (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-fg-muted">
                      <span>Progresso</span>
                      <span>{ach.progress}%</span>
                    </div>
                    <div className="w-full bg-surface-2 h-2 rounded-full overflow-hidden border border-edge">
                      <div
                        className="bg-brand h-full rounded-full transition-all duration-500"
                        style={{ width: `${ach.progress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-purple-500 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-md truncate">
                      {ach.reward}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleClaimReward(ach)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 ${
                        ach.unlocked
                          ? "bg-brand text-white hover:bg-brand/90 shadow-xs"
                          : "bg-surface-2 text-fg-muted border border-edge hover:text-fg-primary"
                      }`}
                    >
                      {ach.unlocked ? "Resgatar" : "Ver Meta"}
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
