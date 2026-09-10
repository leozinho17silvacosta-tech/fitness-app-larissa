import { useState, useEffect, useRef } from "react";
import { api } from "../services/api";
import {
  LayoutDashboard,
  Dumbbell,
  Users,
  LogOut,
  Menu,
  X,
  PlusCircle,
  MessageSquare,
  Sun,
  Moon,
  User,
} from "lucide-react";

// Importando as abas do painel admin
import OverviewTab from "../components/admin/OverviewTab";
import CreateWorkoutTab from "../components/admin/CreateWorkoutTab";
import CreateRoutineTab from "../components/admin/CreateRoutineTab";
import StudentsTab from "../components/admin/StudentsTab";
import MessagesTab from "../components/admin/MessagesTab";
import AdminProfile from "./AdminProfile";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sincronizando o estado do tema
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
      ? "dark"
      : "light";
  });

  const [students, setStudents] = useState<any[]>([]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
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

  // Efeito para fechar o menu do perfil ao clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      // Utilizando a instância centralizada 'api'
      const response = await api.get("/auth/students");
      setStudents(response.data);
    } catch (err) {
      console.error("Erro ao buscar alunos:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div
      className={`${theme} min-h-screen bg-app text-fg-primary flex flex-col md:flex-row transition-colors duration-300 relative overflow-x-hidden`}
    >
      {/* Overlay escuro para mobile quando a sidebar estiver aberta */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-edge transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col justify-between`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 pb-6 mb-6 border-b border-edge">
            <div className="w-10 h-10 flex items-center justify-center overflow-hidden shrink-0">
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
                Painel Administrativo
              </h1>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => {
                setActiveTab("overview");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "overview"
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
              }`}
            >
              <LayoutDashboard size={18} /> Visão Geral
            </button>
            <button
              onClick={() => {
                setActiveTab("workouts");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "workouts"
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
              }`}
            >
              <PlusCircle size={18} /> Montar Treino
            </button>
            <button
              onClick={() => {
                setActiveTab("routines");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "routines"
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
              }`}
            >
              <Dumbbell size={18} /> Criar Rotina
            </button>
            <button
              onClick={() => {
                setActiveTab("messages");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "messages"
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
              }`}
            >
              <MessageSquare size={18} /> Chat com Alunos
            </button>
            <button
              onClick={() => {
                setActiveTab("students");
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "students"
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-surface-2 text-fg-muted hover:text-fg-primary"
              }`}
            >
              <Users size={18} /> Meus Alunos
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-edge">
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
        {/* Header Profissional do Admin */}
        <header className="w-full border-b bg-surface border-edge px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm transition-colors duration-300">
          <div className="flex items-center gap-3 overflow-hidden">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden text-fg-muted hover:text-fg-primary cursor-pointer shrink-0"
              aria-label="Menu"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 className="text-sm sm:text-base md:text-lg font-bold text-fg-primary truncate">
              Bem-vinda,{" "}
              <span className="text-brand font-black">Larissa Vitória</span> ✨
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            {/* Botão de Toggle Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              style={{ color: theme === "dark" ? "#e4e4e7" : "#000000" }}
              className="flex items-center gap-2 px-3 py-2 bg-surface-2 border border-edge rounded-lg cursor-pointer font-medium text-sm hover:border-brand transition-all shadow-sm"
              aria-label="Alternar tema"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-600" />
              )}
            </button>

            {/* Linha divisória lateral */}
            <div
              style={{
                backgroundColor: theme === "dark" ? "#ffffff" : "#000000",
              }}
              className="h-6 w-[2px] opacity-20 transition-colors duration-300 mx-0.5 md:mx-1"
            />

            {/* Container do Avatar com Dropdown para o perfil */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="w-9 h-9 rounded-full bg-brand/20 text-brand font-bold flex items-center justify-center text-sm border border-brand/30 shadow-sm hover:ring-2 hover:ring-brand/50 transition-all cursor-pointer focus:outline-none"
                aria-label="Menu do perfil"
              >
                LV
              </button>

              {/* Menu Dropdown */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-edge rounded-xl shadow-lg py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2 border-b border-edge mb-1">
                    <p className="text-xs font-semibold text-fg-primary">
                      Larissa Vitória
                    </p>
                    <p className="text-[10px] text-fg-muted truncate">
                      Administradora
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActiveTab("profile");
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-fg-primary hover:bg-surface-2 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <User size={15} className="text-brand" /> Ver Perfil
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Body Content */}
        <main className="p-4 sm:p-6 md:p-8 flex-1 max-w-5xl w-full mx-auto space-y-6 overflow-x-hidden">
          {activeTab === "overview" && (
            <OverviewTab students={students} setActiveTab={setActiveTab} />
          )}
          {activeTab === "workouts" && (
            <CreateWorkoutTab students={students} token={token} />
          )}
          {activeTab === "routines" && (
            <CreateRoutineTab students={students} token={token} />
          )}
          {activeTab === "messages" && <MessagesTab students={students} />}
          {activeTab === "students" && (
            <StudentsTab
              students={students}
              onRefresh={fetchStudents}
              token={token}
            />
          )}
          {activeTab === "profile" && <AdminProfile token={token} />}
        </main>
      </div>
    </div>
  );
}
