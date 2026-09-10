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
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import FloatingChat from "../components/FloatingChat";

// Importando as abas separadas
import HomeTab from "../components/student/HomeTab";
import WorkoutsTab from "../components/student/WorkoutsTab";
import RoutinesTab from "../components/student/RoutinesTab";
import CalendarTab from "../components/student/CalendarTab";
import HistoryTab from "../components/student/HistoryTab";
import CalculatorTab from "../components/student/CalculatorTab";
import StudentProfile from "./StudentProfile";
import GamificationTab from "../components/student/GamificationTab";
import { MinhaEvolucao } from "../components/student/EvolutionTab";

export default function StudentDashboard() {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Sincronizando o estado do tema
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
      ? "dark"
      : "light";
  });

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

  // Efeito para persistir e aplicar a classe do tema no documento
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

  // Fechar o menu do perfil ao clicar fora dele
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

  const toggleComplete = async (workoutId: string) => {
    try {
      await api.patch(
        `/api/workouts/${workoutId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      fetchWorkouts();
      toast.success("Status do treino atualizado!");
    } catch (err) {
      console.error("Erro ao atualizar treino:", err);
      toast.error("Erro ao atualizar status do treino.");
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
      className={`${theme} min-h-screen bg-app text-fg-primary flex flex-col md:flex-row transition-colors duration-300 relative overflow-x-hidden`}
    >
      <Toaster position="top-right" reverseOrder={false} />

      {/* Overlay Escuro para Mobile quando a Sidebar estiver aberta */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 sm:w-64 bg-surface border-r border-edge transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col justify-between shadow-2xl md:shadow-none`}
      >
        <div className="p-5 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-edge">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={
                    theme === "dark"
                      ? "/larilogo-dark.png"
                      : "/larilogo-light.png"
                  }
                  alt="Logo Larissa Vitória"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-[10px] font-extrabold tracking-widest uppercase text-brand block">
                  Larissa Vitória
                </span>
                <h1 className="font-bold text-[11px] text-fg-primary tracking-tight uppercase leading-tight">
                  Saúde & Performance
                </h1>
              </div>
            </div>
            {/* Botão X exclusivo para fechar no mobile dentro da sidebar */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden text-fg-muted hover:text-fg-primary p-1 rounded-lg hover:bg-surface-2 cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: "home", label: "Início", icon: Home },
              { id: "workouts", label: "Meus Treinos", icon: LayoutDashboard },
              { id: "routines", label: "Rotinas", icon: Dumbbell },
              { id: "calendar", label: "Meu Calendário", icon: CalendarIcon },
              { id: "history", label: "Histórico", icon: History },
              {
                id: "calculator",
                label: "Calc. de Calorias",
                icon: Calculator,
              },
              { id: "gamification", label: "Conquistas", icon: Trophy },
              { id: "evolution", label: "Minha Evolução", icon: Camera },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-brand text-white shadow-sm"
                      : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
                  }`}
                >
                  <Icon
                    size={18}
                    className={isActive ? "text-white" : "text-fg-muted"}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-edge bg-surface">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut size={18} /> Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen bg-app w-full">
        {/* Header */}
        <header className="w-full border-b bg-surface border-edge px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden text-fg-muted hover:text-fg-primary p-1.5 rounded-xl hover:bg-surface-2 cursor-pointer transition-colors"
              aria-label="Abrir Menu"
            >
              <Menu size={22} />
            </button>
            <h2 className="text-sm sm:text-base md:text-lg font-bold text-fg-primary truncate">
              Olá,{" "}
              <span className="text-brand font-black">
                {user.name ? user.name.split(" ")[0] : "Atleta"}
              </span>{" "}
              💪🏽
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Botão de Toggle Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              style={{ color: theme === "dark" ? "#e4e4e7" : "#000000" }}
              className="flex items-center justify-center p-2 sm:px-3.5 sm:py-2 bg-surface-2 border border-edge rounded-xl cursor-pointer font-medium text-sm hover:border-brand transition-all shadow-2xs"
              aria-label="Alternar tema"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-600" />
              )}
            </button>

            {/* Linha divisória */}
            <div
              style={{
                backgroundColor: theme === "dark" ? "#ffffff" : "#000000",
              }}
              className="h-5 w-[1.5px] opacity-20 transition-colors duration-300 mx-0.5"
            />

            {/* Avatar com Menu Dropdown para o Perfil */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="w-9 h-9 rounded-full bg-brand/20 text-brand font-bold flex items-center justify-center text-sm border border-brand/30 shadow-2xs hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
              >
                {user.name ? user.name.charAt(0).toUpperCase() : "A"}
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-edge rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2 border-b border-edge">
                    <p className="text-[10px] text-fg-muted uppercase tracking-wider font-semibold">
                      Logado como
                    </p>
                    <p className="text-xs font-bold text-fg-primary truncate">
                      {user.name || "Atleta"}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab("profile");
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-fg-primary hover:bg-surface-2 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <User size={15} className="text-brand" /> Ver Meu Perfil
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Body Content */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto space-y-6">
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
          {activeTab === "history" && <HistoryTab workouts={workouts} />}
          {activeTab === "calculator" && <CalculatorTab />}
          {activeTab === "gamification" && <GamificationTab />}
          {activeTab === "evolution" && <MinhaEvolucao />}
          {activeTab === "profile" && <StudentProfile />}
        </main>
      </div>

      <FloatingChat currentUserId={user.id || "student-temp-id"} />
    </div>
  );
}
