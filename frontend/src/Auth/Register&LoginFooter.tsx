import { useState, useEffect } from "react";

interface FooterProps {
  darkLogoSrc?: string;
  lightLogoSrc?: string;
  siteName?: string;
  tagline?: string;
  isDarkMode?: boolean;
}

export function RegisterCardFooter({
  darkLogoSrc = "/larilogo-dark.png",
  lightLogoSrc = "/larilogo-light.png",
  siteName = "Larissa Vitória: Saúde & Performance",
  tagline = "Treino inteligente, foco e evolução contínua.",
  isDarkMode: externalDarkMode,
}: FooterProps) {
  const [internalDarkMode, setInternalDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  useEffect(() => {
    if (typeof externalDarkMode === "boolean") return;

    const root = document.documentElement;
    const syncTheme = () => {
      setInternalDarkMode(root.classList.contains("dark"));
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, [externalDarkMode]);

  const isDarkMode =
    typeof externalDarkMode === "boolean" ? externalDarkMode : internalDarkMode;

  const activeLogo = isDarkMode ? darkLogoSrc : lightLogoSrc;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full px-3 sm:px-6 lg:px-8 pb-4 sm:pb-6 pt-6 pointer-events-none">
      {/* Container Flutuante Glassmorphism + Borda Luminosa */}
      <div
        className={`pointer-events-auto relative mx-auto max-w-7xl rounded-2xl backdrop-blur-xl border transition-all duration-300 overflow-hidden px-4 sm:px-6 py-4 sm:py-5 ${
          isDarkMode
            ? "bg-[#121a15]/85 border-emerald-900/70 shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
            : "bg-[#f7fcfa]/90 border-emerald-300/80 shadow-[0_8px_28px_rgba(16,185,129,0.12)]"
        }`}
      >
        {/* Linha de Energia Inferior */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent to-transparent ${
            isDarkMode ? "via-emerald-400/70" : "via-emerald-600/75"
          }`}
        />

        {/* Brilho Ambiental Sutil */}
        <div
          className={`pointer-events-none absolute -left-16 -bottom-16 h-32 w-32 rounded-full blur-2xl ${
            isDarkMode ? "bg-emerald-500/10" : "bg-emerald-500/15"
          }`}
        />
        <div
          className={`pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full blur-2xl ${
            isDarkMode ? "bg-cyan-500/10" : "bg-teal-400/15"
          }`}
        />

        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-3.5 sm:gap-4">
          {/* Lado Esquerdo: Marca + Tagline */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 min-w-0 text-center sm:text-left">
            <div className="relative shrink-0">
              <div
                className={`absolute -inset-0.5 rounded-full blur-[2px] ${
                  isDarkMode
                    ? "bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-300 opacity-60"
                    : "bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 opacity-75"
                }`}
              />
              <div
                className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden flex items-center justify-center ring-1 ${
                  isDarkMode
                    ? "bg-[#1c2821] ring-white/20"
                    : "bg-[#d6e9e0] ring-emerald-700/20"
                }`}
              >
                <img
                  src={activeLogo}
                  alt={siteName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0">
              <p
                className={`font-['Orbitron',sans-serif] text-[11px] sm:text-sm font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] m-0 leading-snug break-words transition-colors duration-300 ${
                  isDarkMode
                    ? "text-white drop-shadow-[0_0_8px_rgba(52,211,153,0.22)]"
                    : "text-[#0a1912]"
                }`}
              >
                {siteName}
              </p>
              <p
                className={`text-[11px] sm:text-xs m-0 mt-0.5 leading-snug transition-colors duration-300 ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                {tagline}
              </p>
            </div>
          </div>

          {/* Divisória sutil apenas no mobile */}
          <div
            className={`w-full max-w-[180px] h-[1px] sm:hidden ${
              isDarkMode ? "bg-emerald-900/60" : "bg-emerald-300/70"
            }`}
          />

          {/* Lado Direito: Copyright */}
          <div
            className={`flex items-center justify-center text-[11px] sm:text-xs font-medium text-center sm:text-right shrink-0 transition-colors duration-300 ${
              isDarkMode ? "text-zinc-300" : "text-[#24382f]"
            }`}
          >
            <span>© {currentYear} | Todos os direitos reservados.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}