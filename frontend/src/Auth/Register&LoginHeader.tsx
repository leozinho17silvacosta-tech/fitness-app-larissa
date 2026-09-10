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

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const activeLogo = isDarkMode ? darkLogoSrc : lightLogoSrc;

  return (
    <header className="fixed top-0 left-0 z-50 w-full flex justify-between items-center px-2 sm:px-8 py-2.5 sm:py-4 bg-military-surface border-b border-military-border transition-colors duration-300 shadow-sm">
      {/* Lado Esquerdo: Logo + Divisória + Nome do Site */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 pr-1">
        <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-military-surface-2 flex justify-center items-center border border-military-border shrink-0">
          <img
            src={activeLogo}
            alt="Larilogo"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Divisória Vertical */}
        <div
          style={{ backgroundColor: isDarkMode ? "#ffffff" : "#000000" }}
          className="h-4 sm:h-6 w-[2px] transition-colors duration-300 shrink-0"
        />

        <h1
          style={{
            color: isDarkMode ? "#ffffff" : "#000000",
            fontFamily: '"Chewy", cursive',
          }}
          className="text-xs sm:text-2xl m-0 tracking-wide transition-colors duration-300 font-normal leading-tight break-words"
        >
          {siteName}
        </h1>
      </div>

      {/* Lado Direito: Botão de Light/Dark Mode */}
      <button
        type="button"
        onClick={toggleTheme}
        style={{ color: isDarkMode ? "#e4e4e7" : "#000000" }}
        className="flex items-center justify-center p-2 sm:px-3.5 sm:py-2 bg-military-surface-2 border border-military-border rounded-lg cursor-pointer font-medium text-sm hover:border-military-brand transition-all shrink-0"
      >
        {isDarkMode ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-zinc-600" />
        )}
      </button>
    </header>
  );
}
