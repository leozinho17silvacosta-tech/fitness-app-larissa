import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ShieldCheck,
  Dumbbell,
  Lock,
  RefreshCw,
  CheckCheck,
  FileText,
} from "lucide-react";

interface TermosProtocoloProps {
  onAccept?: () => void;
  instagramUrl?: string;
}

const getCurrentYear = (): number => new Date().getFullYear();

const InstagramIcon: React.FC<{ className?: string }> = ({
  className = "w-5 h-5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const protocolSections = [
  {
    number: "01",
    title: "Natureza do Serviço e Isenção de Responsabilidade Médica",
    icon: ShieldCheck,
    content:
      "As ferramentas, sugestões de treinos, dietas e acompanhamentos de peso disponibilizados nesta plataforma têm caráter exclusivamente informativo e de suporte à rotina de autocuidado. Este sistema não substitui a avaliação, o diagnóstico ou o acompanhamento profissional de médicos, educadores físicos, nutricionistas ou fisioterapeutas.",
  },
  {
    number: "02",
    title: "Execução dos Exercícios e Cargas",
    icon: Dumbbell,
    content:
      "O usuário é inteiramente responsável por avaliar sua condição física antes de iniciar qualquer atividade física ou registrar cargas e recordes pessoais (PRs). Caso sinta dores, tonturas, falta de ar ou mal-estar durante os treinos, a execução deve ser interrompida imediatamente e um profissional de saúde qualificado deve ser consultado.",
  },
  {
    number: "03",
    title: "Privacidade, Fotos e Dados Pessoais",
    icon: Lock,
    content:
      "Os registros de evolução corporal (fotos de frente, lado e costas, pesos e anotações) são armazenados com foco na sua privacidade. A plataforma utiliza padrões de segurança para proteger suas informações confidenciais contra acessos não autorizados. Seus dados de imagem e progresso não serão comercializados ou compartilhados com terceiros sem o seu consentimento expresso.",
  },
  {
    number: "04",
    title: "Atualizações e Modificações do Protocolo",
    icon: RefreshCw,
    content:
      "Estes Termos de Protocolo poderão ser atualizados periodicamente para refletir melhorias no sistema, novas funcionalidades ou adequações legais. O uso contínuo da plataforma após alterações constitui a concordância tácita com a nova versão dos termos.",
  },
];

export const TermosProtocolo: React.FC<TermosProtocoloProps> = ({
  onAccept,
  instagramUrl = "https://www.instagram.com/larissa_performance/",
}) => {
  const [accepted, setAccepted] = useState(false);
  const navigate = useNavigate();

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      document.documentElement.classList.contains("dark") ||
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      setIsDarkMode(root.classList.contains("dark"));
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleConfirm = () => {
    if (!accepted) {
      toast.error("Você precisa ler e aceitar os termos para continuar.");
      return;
    }
    toast.success("Termos de Protocolo aceitos com sucesso!");
    if (onAccept) onAccept();

    navigate("/register");
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden transition-colors duration-300 bg-app text-fg-primary selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Futurista */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`absolute inset-0 bg-[size:36px_36px] ${
            isDarkMode
              ? "bg-[linear-gradient(to_right,rgba(16,185,129,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.06)_1px,transparent_1px)]"
              : "bg-[linear-gradient(to_right,rgba(16,185,129,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.08)_1px,transparent_1px)]"
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isDarkMode
              ? "bg-[radial-gradient(circle_at_center,transparent_20%,rgba(9,9,11,0.85)_100%)]"
              : "bg-[radial-gradient(circle_at_center,transparent_25%,rgba(255,255,255,0.85)_100%)]"
          }`}
        />
        <div className="absolute top-1/4 -left-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-[100px] animate-pulse" />
      </div>

      {/* Conteúdo Principal */}
      <main className="flex-1 w-full max-w-4xl mx-auto space-y-5 sm:space-y-6 px-3 sm:px-6 pt-8 sm:pt-12 pb-6 relative z-10">
        {/* Botão de Voltar */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-['Orbitron',sans-serif] font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer group backdrop-blur-md ${
              isDarkMode
                ? "bg-black/55 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                : "bg-white/85 border-emerald-200 text-zinc-800 hover:border-emerald-600 hover:text-emerald-700"
            }`}
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Voltar para o Cadastro</span>
          </button>
        </div>

        {/* Card Principal com Fade Temático + Spotlight */}
        <div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHoveringCard(true)}
          onMouseLeave={() => setIsHoveringCard(false)}
          className={`group relative w-full rounded-3xl p-[1px] transition-all duration-500 shadow-2xl ${
            isDarkMode
              ? "bg-gradient-to-b from-emerald-500/45 via-[#1f2e24]/80 to-black shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
              : "bg-gradient-to-b from-emerald-400/60 via-emerald-100 to-white shadow-[0_20px_50px_rgba(16,185,129,0.16)]"
          }`}
        >
          <div
            style={{
              background: isDarkMode
                ? "linear-gradient(155deg, #1b2a20 0%, #101913 48%, #070908 100%)"
                : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 48%, #ffffff 100%)",
            }}
            className="relative w-full rounded-[23px] p-5 sm:p-8 backdrop-blur-2xl overflow-hidden transition-all duration-300 space-y-6"
          >
            {/* Feixe de Luz Spotlight */}
            <div
              className="pointer-events-none absolute -inset-px rounded-[23px] transition-opacity duration-300"
              style={{
                opacity: isHoveringCard ? 1 : 0,
                background: isDarkMode
                  ? `radial-gradient(500px circle at ${mousePos.x}px ${mousePos.y}px, rgba(74, 222, 128, 0.14), transparent 48%)`
                  : `radial-gradient(500px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.18), transparent 48%)`,
              }}
            />

            {/* Linha de Energia Superior */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

            {/* Cantoneiras HUD */}
            <span className="pointer-events-none absolute top-3 left-3 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-500/70 rounded-tl-sm" />
            <span className="pointer-events-none absolute top-3 right-3 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-500/70 rounded-tr-sm" />
            <span className="pointer-events-none absolute bottom-3 left-3 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-bl-sm" />
            <span className="pointer-events-none absolute bottom-3 right-3 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-br-sm" />

            {/* Cabeçalho dos Termos */}
            <div
              className={`relative border-b pb-5 space-y-2 ${
                isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
              }`}
            >
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                  isDarkMode
                    ? "bg-emerald-950/70 border-emerald-500/30"
                    : "bg-white/80 border-emerald-500/30"
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span
                  className={`text-[10px] font-mono font-semibold uppercase tracking-[0.2em] ${
                    isDarkMode ? "text-emerald-300" : "text-emerald-800"
                  }`}
                >
                  Legal & Condições de Uso
                </span>
              </div>

              <h2
                className={`font-['Orbitron',sans-serif] text-xl sm:text-3xl font-extrabold uppercase tracking-[0.05em] ${
                  isDarkMode
                    ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.22)]"
                    : "text-zinc-900"
                }`}
              >
                Termos de{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Protocolo
                </span>
              </h2>

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Última atualização: Dezembro de 2026. Leia atentamente as
                diretrizes de segurança, uso e responsabilidade do nosso
                protocolo de treinamento e evolução.
              </p>
            </div>

            {/* Seções dos Termos com Scroll */}
            <div className="relative space-y-4 max-h-[400px] sm:max-h-[460px] overflow-y-auto pr-1 sm:pr-2">
              {protocolSections.map((section) => {
                const SectionIcon = section.icon;
                return (
                  <div
                    key={section.number}
                    className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/70 hover:border-emerald-700/80"
                        : "bg-white/80 border-emerald-200/90 hover:border-emerald-400/80"
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <span
                        className={`p-2 rounded-xl border shrink-0 mt-0.5 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                        }`}
                      >
                        <SectionIcon className="w-4 h-4" />
                      </span>

                      <div className="min-w-0">
                        <span
                          className={`block text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${
                            isDarkMode ? "text-emerald-400" : "text-emerald-700"
                          }`}
                        >
                          Cláusula {section.number}
                        </span>
                        <h3
                          className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.04em] leading-snug mt-0.5 ${
                            isDarkMode ? "text-white" : "text-zinc-900"
                          }`}
                        >
                          {section.title}
                        </h3>
                      </div>
                    </div>

                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed pl-0 sm:pl-11 ${
                        isDarkMode ? "text-zinc-300" : "text-zinc-700"
                      }`}
                    >
                      {section.content}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Área de Aceitação e Confirmação Centralizada */}
            <div
              className={`relative rounded-2xl border p-4 sm:p-5 space-y-4 ${
                isDarkMode
                  ? "bg-black/55 border-emerald-900/80"
                  : "bg-white/85 border-emerald-200"
              }`}
            >
              <label className="flex items-start justify-center gap-3 cursor-pointer group/check max-w-2xl mx-auto">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-emerald-500 cursor-pointer shrink-0"
                />
                <span
                  className={`text-xs sm:text-sm leading-relaxed transition-colors ${
                    isDarkMode
                      ? "text-zinc-200 group-hover/check:text-white"
                      : "text-zinc-800 group-hover/check:text-zinc-950"
                  }`}
                >
                  Li e compreendi os{" "}
                  <strong className="font-bold">Termos de Protocolo</strong>,
                  isenções de responsabilidade e diretrizes de privacidade do
                  aplicativo.
                </span>
              </label>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!accepted}
                  className="group/btn relative w-full sm:w-auto sm:min-w-[300px] overflow-hidden rounded-xl py-3.5 px-7 font-['Orbitron',sans-serif] font-bold tracking-[0.14em] text-xs sm:text-sm uppercase text-white bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.55)] transition-all duration-300 disabled:opacity-45 cursor-pointer active:scale-[0.99]"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />

                  <span className="relative flex items-center justify-center gap-2">
                    <CheckCheck className="w-4 h-4" />
                    <span>Concordar e Continuar</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Exclusivo dos Termos */}
      <footer className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-6 pt-2 relative z-10">
        <div
          className={`relative rounded-2xl border px-4 sm:px-6 py-3.5 sm:py-4 backdrop-blur-xl overflow-hidden transition-all duration-300 flex items-center justify-between gap-4 ${
            isDarkMode
              ? "bg-black/60 border-emerald-900/80 shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
              : "bg-white/85 border-emerald-200 shadow-[0_10px_28px_rgba(16,185,129,0.12)]"
          }`}
        >
          <div className="pointer-events-none absolute inset-x-8 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/75 to-transparent" />

          <p
            className={`font-['Orbitron',sans-serif] text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.06em] leading-snug m-0 ${
              isDarkMode ? "text-zinc-200" : "text-zinc-800"
            }`}
          >
            © {getCurrentYear()} Todos os direitos reservados | Larissa Vitória: Saúde & Performance
          </p>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da Larissa"
            className={`group/ig relative flex items-center justify-center w-10 h-10 rounded-xl border transition-all duration-300 hover:scale-110 hover:-rotate-6 active:scale-95 shrink-0 ${
              isDarkMode
                ? "bg-emerald-950/70 border-emerald-500/35 text-emerald-300 hover:border-emerald-400 hover:text-white hover:shadow-[0_0_22px_rgba(52,211,153,0.45)]"
                : "bg-emerald-50 border-emerald-300 text-emerald-700 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white hover:shadow-[0_8px_22px_rgba(16,185,129,0.35)]"
            }`}
          >
            <InstagramIcon className="w-5 h-5 transition-transform duration-300 group-hover/ig:scale-110" />
          </a>
        </div>
      </footer>
    </div>
  );
};