import React from "react";

interface DashboardHeaderProps {
  siteName?: string;
  userName?: string;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  siteName = "Larissa Vitória: Saúde & Performance",
  userName,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="w-full border-b bg-surface border-edge px-6 py-4 flex items-center justify-between sticky top-0 z-50 transition-colors duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand/20 border border-brand/30 flex items-center justify-center text-brand font-black">
          LV
        </div>
        <div>
          <span className="text-[10px] font-extrabold tracking-widest uppercase text-brand block">
            Painel do Aluno
          </span>
          <h1 className="text-sm md:text-base font-black tracking-tight text-fg-primary uppercase">
            {siteName}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {userName && (
          <span className="hidden md:inline-block text-xs font-bold text-fg-muted uppercase tracking-wider">
            Olá, <span className="text-fg-primary">{userName}</span>
          </span>
        )}

        {/* Botão de Alternância de Tema */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2.5 rounded-xl border bg-surface-2 border-edge text-fg-primary hover:text-brand hover:border-brand/40 transition-all cursor-pointer flex items-center justify-center shadow-sm"
          aria-label="Alternar tema"
        >
          <span className="material-symbols-outlined text-[20px]">
            {theme === "dark" ? "light_mode" : "dark_mode"}
          </span>
        </button>
      </div>
    </header>
  );
};
