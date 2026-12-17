import { useState, useEffect, useRef } from "react";
import api from "../services/api";
import {
  Dumbbell,
  Calendar as CalendarIcon,
  LayoutDashboard,
  History,
  Calculator,
  LogOut,
  Menu,
  X,
  Home,
  User,
  Trophy,
  Camera,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import FloatingChat from "../components/FloatingChat";

import HomeTab from "../components/student/HomeTab";
import WorkoutsTab from "../components/student/WorkoutsTab";
import RoutinesTab from "../components/student/RoutinesTab";
import CalendarTab from "../components/student/CalendarTab";
import HistoryTab, {
  type WorkoutHistoryEntry,
} from "../components/student/HistoryTab";
import CalculatorTab from "../components/student/CalculatorTab";
import StudentProfile from "./StudentProfile";
import GamificationTab from "../components/student/GamificationTab";
import { MinhaEvolucao } from "../components/student/EvolutionTab";

const navItems = [
  { id: "home", label: "Início", code: "01", icon: Home },
  { id: "workouts", label: "Meus Treinos", code: "02", icon: LayoutDashboard },
  { id: "routines", label: "Rotinas", code: "03", icon: Dumbbell },
  { id: "calendar", label: "Meu Calendário", code: "04", icon: CalendarIcon },
  { id: "history", label: "Histórico", code: "05", icon: History },
  {
    id: "calculator",
    label: "Calc. de Calorias",
    code: "06",
    icon: Calculator,
  },
  { id: "gamification", label: "Conquistas", code: "07", icon: Trophy },
  { id: "evolution", label: "Minha Evolução", code: "08", icon: Camera },
];

export default function StudentDashboard() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [historyLogs, setHistoryLogs] = useState<WorkoutHistoryEntry[]>([]);
  const [activeTab, setActiveTab] = useState("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
      ? "dark"
      : "light";
  });

  const isDarkMode = theme === "dark";

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [selectedWorkoutFilter, setSelectedWorkoutFilter] = useState("todos");

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => {
    setTheme((prev) => {
      const nextTheme = prev === "dark" ? "light" : "dark";
      toast.success(
        `Tema alterado para ${nextTheme === "dark" ? "Escuro" : "Claro"}`,
        {
          id: "theme-toast",
          duration: 1500,
        },
      );
      return nextTheme;
    });
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [theme]);

  const user = JSON.parse(localStorage.getItem("@FitnessApp:user") || "{}");
  const token = localStorage.getItem("@FitnessApp:token");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user.id) {
      fetchWorkouts();
      fetchRoutines();
      fetchWorkoutHistory();
    }
  }, []);

  const fetchWorkouts = async () => {
    try {
      const response = await api.get(`/api/workouts/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkouts(response.data);
    } catch (err) {
      console.error("Erro ao buscar treinos:", err);
      toast.error("Erro ao carregar treinos.");
    }
  };

  const fetchRoutines = async () => {
    try {
      const response = await api.get(`/api/routines`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRoutines(response.data);
    } catch (err) {
      console.error("Erro ao buscar rotinas:", err);
    }
  };

  const fetchWorkoutHistory = async () => {
    if (!user.id) return;
    try {
      const response = await api.get(`/api/workouts/history/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistoryLogs(response.data);
    } catch (err) {
      console.error("Erro ao buscar histórico:", err);
    }
  };

  const toggleComplete = async (workoutId: string) => {
    try {
      await api.patch(
        `/api/workouts/${workoutId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      fetchWorkouts();
      fetchWorkoutHistory();
    } catch (err) {
      console.error("Erro ao atualizar treino:", err);
      toast.error("Erro ao atualizar status do treino.");
    }
  };

  const handleDeleteHistoryEntry = async (historyId: string) => {
    try {
      await api.delete(`/api/workouts/history/${historyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setHistoryLogs((prev) =>
        prev.filter((entry) => entry.historyId !== historyId),
      );
      toast.success("Registro removido do histórico!");
    } catch (err) {
      console.error("Erro ao excluir registro do histórico:", err);
      toast.error("Erro ao excluir registro do histórico.");
    }
  };

  const handleUpdateWorkoutDay = async (workoutId: string, newDay: string) => {
    try {
      await api.patch(
        `/api/workouts/${workoutId}`,
        { day: newDay },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setWorkouts((prevWorkouts) =>
        prevWorkouts.map((w) =>
          w.id === workoutId ? { ...w, day: newDay } : w,
        ),
      );
      toast.success("Dia do treino remarcado com sucesso!");
    } catch (err) {
      console.error("Erro ao atualizar o dia do treino:", err);
      toast.error("Erro ao atualizar o dia do treino.");
    }
  };

  const completedCount = workouts.filter((w) => w.completed).length;
  const totalCount = workouts.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Saindo da conta...");
    setTimeout(() => {
      window.location.href = "/login";
    }, 800);
  };

  return (
    <div
      className={`${theme} min-h-screen bg-app text-fg-primary flex flex-col md:flex-row transition-colors duration-300 relative overflow-x-hidden selection:bg-emerald-500/30 selection:text-emerald-200`}
    >
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          style: {
            background: isDarkMode ? "#121a15" : "#f7fcfa",
            color: isDarkMode ? "#f4f4f5" : "#0a1912",
            border: isDarkMode
              ? "1px solid rgba(52, 211, 153, 0.25)"
              : "1px solid rgba(5, 150, 105, 0.25)",
          },
        }}
      />

      {/* Background Futurista (Grade HUD + Orbes de Luz Ambiental) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`absolute inset-0 bg-[size:36px_36px] ${
            isDarkMode
              ? "bg-[linear-gradient(to_right,rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.05)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(16,185,129,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.08)_1px,transparent_1px)]"
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isDarkMode
              ? "bg-[radial-gradient(circle_at_center,transparent_25%,rgba(10,15,13,0.88)_100%)]"
              : "bg-[radial-gradient(circle_at_center,transparent_25%,rgba(232,243,238,0.88)_100%)]"
          }`}
        />
        <div className="absolute top-1/4 -left-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-[100px] animate-pulse" />
      </div>

      {/* Overlay Escuro para Mobile quando a Sidebar estiver aberta */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/55 z-30 md:hidden backdrop-blur-xs transition-opacity duration-300"
        />
      )}

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 sm:w-64 transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-out flex flex-col justify-between backdrop-blur-2xl border-r overflow-hidden ${
          isDarkMode
            ? "bg-[#121a15]/90 border-emerald-900/75 shadow-[8px_0_32px_rgba(0,0,0,0.5)]"
            : "bg-[#f7fcfa]/92 border-emerald-300/85 shadow-[8px_0_28px_rgba(16,185,129,0.12)]"
        }`}
      >
        {/* Linha de Energia Superior */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent ${
            isDarkMode ? "via-emerald-400/70" : "via-emerald-600/75"
          }`}
        />

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          <div
            className={`flex items-center justify-between pb-5 mb-5 border-b ${
              isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0 group">
                <div
                  className={`absolute -inset-0.5 rounded-full blur-[2px] opacity-75 group-hover:opacity-100 transition-opacity ${
                    isDarkMode
                      ? "bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-300"
                      : "bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400"
                  }`}
                />
                <div
                  className={`relative w-10 h-10 rounded-full overflow-hidden flex items-center justify-center ring-1 ${
                    isDarkMode
                      ? "bg-[#1c2821] ring-white/20"
                      : "bg-[#d6e9e0] ring-emerald-700/20"
                  }`}
                >
                  <img
                    src={
                      isDarkMode ? "/larilogo-dark.png" : "/larilogo-light.png"
                    }
                    alt="Logo Larissa Vitória"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ${
                    isDarkMode ? "ring-[#121a15]" : "ring-[#f7fcfa]"
                  }`}
                />
              </div>

              <div className="min-w-0">
                <span
                  className={`text-[9px] font-mono font-bold tracking-[0.2em] uppercase block ${
                    isDarkMode ? "text-emerald-300" : "text-emerald-700"
                  }`}
                >
                  Larissa Vitória
                </span>
                <h1
                  className={`font-['Orbitron',sans-serif] font-bold text-[9.5px] sm:text-[10px] tracking-[0.04em] uppercase leading-tight whitespace-nowrap ${
                    isDarkMode ? "text-white" : "text-[#0a1912]"
                  }`}
                >
                  Saúde & Performance
                </h1>
              </div>
            </div>

            {/* Botão X exclusivo para fechar no mobile dentro da sidebar */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Fechar menu"
              className={`md:hidden p-1.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                isDarkMode
                  ? "bg-black/45 border-emerald-900/70 text-zinc-300 hover:border-emerald-400 hover:text-emerald-300"
                  : "bg-white/80 border-emerald-200 text-zinc-700 hover:border-emerald-600 hover:text-emerald-800"
              }`}
            >
              <X size={18} />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`group/nav w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? isDarkMode
                        ? "bg-gradient-to-r from-emerald-600/90 via-teal-600/80 to-emerald-700/80 text-white shadow-[0_0_20px_rgba(16,185,129,0.28)] border border-emerald-400/40"
                        : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-[0_8px_20px_rgba(5,150,105,0.25)]"
                      : isDarkMode
                        ? "text-zinc-300 hover:bg-emerald-950/55 hover:text-white border border-transparent hover:border-emerald-900/70"
                        : "text-[#24382f] hover:bg-white/85 hover:text-[#0a1912] border border-transparent hover:border-emerald-200"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={18}
                      className={`shrink-0 transition-transform duration-200 group-hover/nav:scale-110 ${
                        isActive
                          ? "text-white"
                          : isDarkMode
                            ? "text-emerald-400/85"
                            : "text-emerald-700"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  <span
                    className={`text-[9px] font-mono tracking-wider ${
                      isActive
                        ? "text-white/90"
                        : isDarkMode
                          ? "text-zinc-500 group-hover/nav:text-emerald-300"
                          : "text-zinc-400 group-hover/nav:text-emerald-700"
                    }`}
                  >
                    {isActive ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      item.code
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className={`p-3.5 sm:p-4 border-t ${
            isDarkMode
              ? "border-emerald-900/70 bg-black/35"
              : "border-emerald-200/90 bg-white/60"
          }`}
        >
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer ${
              isDarkMode
                ? "text-rose-400 border-rose-500/20 bg-rose-950/20 hover:bg-rose-950/45 hover:border-rose-500/40"
                : "text-rose-700 border-rose-200 bg-rose-50/80 hover:bg-rose-100 hover:border-rose-300"
            }`}
          >
            <LogOut size={17} />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen w-full relative z-10">
        {/* Header */}
        <header
          className={`w-full border-b px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 sticky top-0 z-30 backdrop-blur-xl transition-colors duration-300 ${
            isDarkMode
              ? "bg-[#121a15]/88 border-emerald-900/75 shadow-[0_8px_28px_rgba(0,0,0,0.35)]"
              : "bg-[#f7fcfa]/92 border-emerald-300/85 shadow-[0_8px_24px_rgba(16,185,129,0.1)]"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`md:hidden p-2 rounded-xl border cursor-pointer transition-all shrink-0 ${
                isDarkMode
                  ? "bg-[#1c2821]/90 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                  : "bg-[#d6e9e0]/85 border-emerald-300/90 text-[#0a1912] hover:border-emerald-600"
              }`}
              aria-label="Abrir Menu"
            >
              <Menu size={20} />
            </button>

            <h2
              className={`font-['Orbitron',sans-serif] text-sm sm:text-base md:text-lg font-bold uppercase tracking-[0.04em] truncate ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              Olá,{" "}
              <span
                className={isDarkMode ? "text-emerald-300" : "text-emerald-700"}
              >
                {user.name ? user.name.split(" ")[0] : "Atleta"}
              </span>{" "}
              <span className="not-italic">💪🏽</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Botão de Toggle Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex items-center justify-center p-2 sm:px-3.5 sm:py-2 border rounded-xl cursor-pointer font-medium text-sm transition-all duration-300 active:scale-95 ${
                isDarkMode
                  ? "bg-[#1c2821]/90 border-emerald-900/80 text-zinc-100 hover:border-emerald-400 hover:shadow-[0_0_18px_rgba(16,185,129,0.2)]"
                  : "bg-[#d6e9e0]/85 border-emerald-300/90 text-[#0a1912] hover:border-emerald-600 hover:shadow-[0_0_16px_rgba(16,185,129,0.16)]"
              }`}
              aria-label="Alternar tema"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400 transition-transform duration-500 hover:rotate-90" />
              ) : (
                <Moon className="w-4 h-4 text-emerald-800 transition-transform duration-500 hover:-rotate-12" />
              )}
            </button>

            {/* Linha divisória */}
            <div
              className={`h-5 w-[1.5px] opacity-25 mx-0.5 ${
                isDarkMode ? "bg-emerald-300" : "bg-emerald-800"
              }`}
            />

            {/* Avatar com Menu Dropdown para o Perfil */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={`w-9 h-9 rounded-full font-['Orbitron',sans-serif] font-bold flex items-center justify-center text-sm border transition-all duration-200 cursor-pointer focus:outline-none active:scale-95 ${
                  isDarkMode
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40 hover:border-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.18)]"
                    : "bg-emerald-600/15 text-emerald-800 border-emerald-600/35 hover:border-emerald-700"
                }`}
              >
                {user.name ? user.name.charAt(0).toUpperCase() : "A"}
              </button>

              {isProfileMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-52 rounded-2xl border shadow-2xl py-2 z-50 backdrop-blur-xl overflow-hidden ${
                    isDarkMode
                      ? "bg-[#121a15]/95 border-emerald-800/80 text-white"
                      : "bg-[#f7fcfa]/95 border-emerald-300 text-[#0a1912]"
                  }`}
                >
                  <div
                    className={`px-4 py-2.5 border-b ${
                      isDarkMode
                        ? "border-emerald-900/70"
                        : "border-emerald-200/90"
                    }`}
                  >
                    <p
                      className={`text-[9px] font-mono uppercase tracking-[0.18em] font-semibold ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }`}
                    >
                      Logado como
                    </p>
                    <p className="text-xs font-bold truncate mt-0.5">
                      {user.name || "Atleta"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("profile");
                      setIsProfileMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isDarkMode
                        ? "text-zinc-200 hover:bg-emerald-950/60 hover:text-emerald-300"
                        : "text-zinc-800 hover:bg-emerald-100/70 hover:text-emerald-800"
                    }`}
                  >
                    <User
                      size={15}
                      className={
                        isDarkMode ? "text-emerald-400" : "text-emerald-700"
                      }
                    />
                    <span>Ver Meu Perfil</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Body Content */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto space-y-6">
          <div
            className={`relative rounded-2xl sm:rounded-3xl border p-4 sm:p-6 md:p-7 backdrop-blur-xl transition-all duration-300 ${
              isDarkMode
                ? "bg-[#121a15]/70 border-emerald-900/65 shadow-[0_16px_45px_rgba(0,0,0,0.4)]"
                : "bg-[#f7fcfa]/80 border-emerald-300/75 shadow-[0_14px_38px_rgba(16,185,129,0.1)]"
            }`}
          >
            <div
              className={`pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent ${
                isDarkMode ? "via-emerald-400/55" : "via-emerald-600/60"
              }`}
            />

            {activeTab === "home" && (
              <HomeTab
                workouts={workouts}
                setActiveTab={setActiveTab}
                completedCount={completedCount}
                totalCount={totalCount}
                progressPercent={progressPercent}
              />
            )}
            {activeTab === "workouts" && (
              <WorkoutsTab
                workouts={workouts}
                toggleComplete={toggleComplete}
                onUpdateWorkoutDay={handleUpdateWorkoutDay}
                initialFilter={selectedWorkoutFilter}
              />
            )}
            {activeTab === "routines" && <RoutinesTab routines={routines} />}
            {activeTab === "calendar" && (
              <CalendarTab
                workouts={workouts}
                onSelectWorkout={(_workoutId, dayFilter) => {
                  if (dayFilter) {
                    setSelectedWorkoutFilter(dayFilter);
                  }
                  setActiveTab("workouts");
                }}
              />
            )}
            {activeTab === "history" && (
              <HistoryTab
                workouts={workouts}
                historyLogs={historyLogs}
                onDeleteHistoryEntry={handleDeleteHistoryEntry}
              />
            )}
            {activeTab === "calculator" && <CalculatorTab />}
            {activeTab === "gamification" && <GamificationTab />}
            {activeTab === "evolution" && <MinhaEvolucao />}
            {activeTab === "profile" && <StudentProfile />}
          </div>
        </main>
      </div>

      <FloatingChat currentUserId={user.id || "student-temp-id"} />
    </div>
  );
}
