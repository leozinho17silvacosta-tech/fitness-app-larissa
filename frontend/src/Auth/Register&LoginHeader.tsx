import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";

interface HeaderProps {
  darkLogoSrc?: string;
  lightLogoSrc?: string;
  siteName?: string;
  onThemeToggle?: (isDark: boolean) => void;
}

export function RegisterCardHeader({
  darkLogoSrc = "/larilogo-dark.png",
  lightLogoSrc = "/larilogo-light.png",
  siteName = "Larissa Vitória: Saúde & Performance",
  onThemeToggle,
}: HeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
    if (onThemeToggle) {
      onThemeToggle(isDarkMode);
    }
  }, [isDarkMode, onThemeToggle]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);
  const activeLogo = isDarkMode ? darkLogoSrc : lightLogoSrc;

  const colonIndex = siteName.indexOf(":");
  const hasColon = colonIndex !== -1;
  const firstPart = hasColon ? siteName.slice(0, colonIndex + 1) : siteName;
  const secondPart = hasColon ? siteName.slice(colonIndex + 1).trim() : "";

  return (
    <header className="fixed top-0 left-0 z-50 w-full px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-4 pointer-events-none">
      {/* Container Flutuante Glassmorphism + Borda Luminosa */}
      <div
        className={`pointer-events-auto relative mx-auto max-w-7xl flex items-center justify-between gap-2.5 sm:gap-4 px-3 sm:px-6 py-2 sm:py-3.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 overflow-hidden ${
          isDarkMode
            ? "bg-[#121a15]/85 border-emerald-900/75 shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
            : "bg-[#f7fcfa]/90 border-emerald-300/85 shadow-[0_8px_28px_rgba(16,185,129,0.12)]"
        }`}
      >
        {/* Linha de Energia Superior */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent ${
            isDarkMode ? "via-emerald-400/70" : "via-emerald-600/75"
          }`}
        />

        {/* Brilho Ambiental Sutil no Fundo */}
        <div
          className={`pointer-events-none absolute -left-16 -top-16 h-32 w-32 rounded-full blur-2xl ${
            isDarkMode ? "bg-emerald-500/10" : "bg-emerald-500/15"
          }`}
        />
        <div
          className={`pointer-events-none absolute -right-16 -bottom-16 h-32 w-32 rounded-full blur-2xl ${
            isDarkMode ? "bg-cyan-500/10" : "bg-teal-400/15"
          }`}
        />

        {/* Lado Esquerdo: Avatar com Halo Neon + Divisor Gradiente + Título */}
        <div className="relative flex items-center gap-2 sm:gap-3.5 md:gap-4 min-w-0 flex-1">
          {/* Logo com Anel Orbital */}
          <div className="relative shrink-0 group">
            <div
              className={`absolute -inset-0.5 rounded-full blur-[2px] group-hover:opacity-100 transition-opacity duration-300 ${
                isDarkMode
                  ? "bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-300 opacity-75"
                  : "bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 opacity-80"
              }`}
            />
            <div
              className={`relative w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full overflow-hidden flex items-center justify-center ring-1 ${
                isDarkMode
                  ? "bg-[#1c2821] ring-white/20"
                  : "bg-[#d6e9e0] ring-emerald-700/20"
              }`}
            >
              <img
                src={activeLogo}
                alt={siteName}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            {/* Indicador de Status Ativo */}
            <span
              className={`absolute bottom-0 right-0 block h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-emerald-400 ring-2 ${
                isDarkMode ? "ring-[#121a15]" : "ring-[#f7fcfa]"
              }`}
            />
          </div>

          {/* Divisória Vertical Futurista */}
          <div
            className={`h-6 sm:h-7 w-[1.5px] rounded-full bg-gradient-to-b from-transparent to-transparent shrink-0 ${
              isDarkMode ? "via-emerald-400/80" : "via-emerald-600/75"
            }`}
          />

          {/* Identidade */}
          <div className="min-w-0 flex-1">
            <h1
              className={`font-['Orbitron',sans-serif] text-[10px] sm:text-base md:text-xl m-0 font-bold uppercase tracking-[0.04em] sm:tracking-[0.07em] leading-tight transition-colors duration-300 ${
                isDarkMode
                  ? "text-white drop-shadow-[0_0_10px_rgba(52,211,153,0.28)]"
                  : "text-[#0a1912]"
              }`}
            >
              {hasColon ? (
                <>
                  <span className="block sm:inline">{firstPart}</span>
                  <span className="hidden sm:inline"> </span>
                  <span className="block sm:inline">{secondPart}</span>
                </>
              ) : (
                siteName
              )}
            </h1>
          </div>
        </div>

        {/* Lado Direito: Botão de Tema (Somente Sol / Lua) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDarkMode ? "Ativar modo claro" : "Ativar modo escuro"}
          className={`relative group flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl border cursor-pointer transition-all duration-300 active:scale-95 shrink-0 ${
            isDarkMode
              ? "bg-[#1c2821]/90 border-emerald-900/80 text-zinc-100 hover:border-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.22)]"
              : "bg-[#d6e9e0]/85 border-emerald-300/90 text-[#0a1912] hover:border-emerald-600 hover:shadow-[0_0_18px_rgba(16,185,129,0.18)]"
          }`}
        >
          <span className="relative flex items-center justify-center">
            {isDarkMode ? (
              <Sun className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-amber-400 transition-transform duration-500 group-hover:rotate-90" />
            ) : (
              <Moon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-emerald-800 transition-transform duration-500 group-hover:-rotate-12" />
            )}
          </span>
        </button>
      </div>
    </header>
  );
}