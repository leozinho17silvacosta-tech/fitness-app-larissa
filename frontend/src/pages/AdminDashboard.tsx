import { useState, useEffect, useRef } from "react";
import api from "../services/api";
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
import { Toaster } from "react-hot-toast";

import OverviewTab from "../components/admin/OverviewTab";
import CreateWorkoutTab from "../components/admin/CreateWorkoutTab";
import CreateRoutineTab from "../components/admin/CreateRoutineTab";
import StudentsTab from "../components/admin/StudentsTab";
import MessagesTab from "../components/admin/MessagesTab";
import AdminProfile from "./AdminProfile";

const NAV_ITEMS = [
  { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
  { id: "workouts", label: "Montar Treino", icon: PlusCircle },
  { id: "routines", label: "Criar Rotina", icon: Dumbbell },
  { id: "messages", label: "Chat com Alunos", icon: MessageSquare },
  { id: "students", label: "Meus Alunos", icon: Users },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const [students, setStudents] = useState<any[]>([]);

  const isDark = theme === "dark";

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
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

  const fetchStudents = async () => {
    try {
      const response = await api.get("/api/auth/students");
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Erro ao buscar alunos:", err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const sidebarStyle = {
    background: isDark
      ? "linear-gradient(180deg, #131f17 0%, #0b120e 55%, #060807 100%)"
      : "linear-gradient(180deg, #e6faf0 0%, #f4fcf8 55%, #ffffff 100%)",
  };

  return (
    <div
      className={`${theme} min-h-screen bg-app text-fg-primary flex flex-col md:flex-row transition-colors duration-300 relative overflow-x-hidden`}
    >
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          style: {
            background: isDark ? "#121a15" : "#f7fcfa",
            color: isDark ? "#f4f4f5" : "#0a1912",
            border: isDark
              ? "1px solid rgba(52, 211, 153, 0.28)"
              : "1px solid rgba(5, 150, 105, 0.28)",
          },
        }}
      />

      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        style={sidebarStyle}
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col justify-between backdrop-blur-xl ${
          isDark ? "border-emerald-900/75" : "border-emerald-200/90"
        }`}
      >
        <div className="p-5 sm:p-6">
          <div
            className={`flex items-center gap-3 pb-5 mb-5 border-b ${
              isDark ? "border-emerald-900/70" : "border-emerald-200/90"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl border p-1 flex items-center justify-center overflow-hidden shrink-0 ${
                isDark
                  ? "bg-black/45 border-emerald-500/35"
                  : "bg-white/90 border-emerald-300"
              }`}
            >
              <img
                src={isDark ? "/larilogo-dark.png" : "/larilogo-light.png"}
                alt="Logo Larissa Vitória"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <span
                className={`text-[10px] font-['Orbitron',sans-serif] font-extrabold tracking-widest uppercase block truncate ${
                  isDark ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                Larissa Vitória
              </span>
              <h1 className="font-['Orbitron',sans-serif] font-bold text-[11px] text-fg-primary tracking-tight uppercase leading-tight truncate">
                Painel Admin
              </h1>
            </div>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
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
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-['Orbitron',sans-serif] text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.28)]"
                      : isDark
                        ? "border-transparent text-zinc-300 hover:text-white hover:bg-emerald-950/50 hover:border-emerald-900/70"
                        : "border-transparent text-[#24382f] hover:text-[#0a1912] hover:bg-white/80 hover:border-emerald-200"
                  }`}
                >
                  <Icon size={17} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className={`p-4 border-t ${
            isDark ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-['Orbitron',sans-serif] text-[11px] font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition-all cursor-pointer"
          >
            <LogOut size={17} />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen bg-app w-full">
        {/* Header do Admin */}
        <header
          className={`w-full border-b px-4 md:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 backdrop-blur-xl transition-colors duration-300 ${
            isDark
              ? "bg-[#0c140f]/90 border-emerald-900/75 shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
              : "bg-white/90 border-emerald-200/90 shadow-xs"
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`md:hidden p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? "bg-black/40 border-emerald-900/70 text-zinc-200 hover:border-emerald-400"
                  : "bg-emerald-50 border-emerald-200 text-[#0a1912] hover:border-emerald-600"
              }`}
              aria-label="Menu"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <h2 className="font-['Orbitron',sans-serif] text-xs sm:text-sm md:text-base font-extrabold uppercase tracking-[0.04em] text-fg-primary truncate">
              Bem-vinda,{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent font-black">
                Larissa Vitória
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer font-medium text-sm transition-all ${
                isDark
                  ? "bg-black/45 border-emerald-900/80 text-zinc-200 hover:border-emerald-400"
                  : "bg-white border-emerald-300/90 text-[#0a1912] hover:border-emerald-600"
              }`}
              aria-label="Alternar tema"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-emerald-800" />
              )}
            </button>

            <div
              className={`h-6 w-[1px] mx-0.5 ${
                isDark ? "bg-emerald-800/70" : "bg-emerald-300/80"
              }`}
            />

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={`w-9 h-9 rounded-full font-['Orbitron',sans-serif] font-extrabold flex items-center justify-center text-xs border shadow-sm hover:ring-2 hover:ring-emerald-400/50 transition-all cursor-pointer focus:outline-none ${
                  isDark
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
                    : "bg-emerald-500/15 text-emerald-800 border-emerald-500/40"
                }`}
                aria-label="Menu do perfil"
              >
                LV
              </button>

              {isProfileMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-2xl border shadow-xl py-1.5 z-50 backdrop-blur-xl ${
                    isDark
                      ? "bg-[#121c15] border-emerald-800/80"
                      : "bg-white border-emerald-200"
                  }`}
                >
                  <div
                    className={`px-4 py-2 border-b mb-1 ${
                      isDark ? "border-emerald-900/70" : "border-emerald-100"
                    }`}
                  >
                    <p className="font-['Orbitron',sans-serif] text-[11px] font-bold text-fg-primary truncate">
                      Larissa Vitória
                    </p>
                    <p className="text-[10px] font-mono text-fg-muted truncate">
                      Administradora
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActiveTab("profile");
                    }}
                    className={`w-full text-left px-4 py-2 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider text-fg-primary flex items-center gap-2 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-emerald-950/60" : "hover:bg-emerald-50"
                    }`}
                  >
                    <User size={14} className="text-emerald-500" />
                    <span>Ver Perfil</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Conteúdo Dinâmico */}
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
