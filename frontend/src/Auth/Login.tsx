import React, { useState } from "react";
import { RegisterCardHeader } from "./Register&LoginHeader";
import { RegisterCardFooter } from "./Register&LoginFooter";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from "lucide-react";

interface LoginPageProps {
  onSwitchToRegister?: () => void;
  onSuccessLogin?: () => void;
  darkLogoSrc?: string;
  lightLogoSrc?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSwitchToRegister,
  onSuccessLogin,
  darkLogoSrc,
  lightLogoSrc,
}) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    () => localStorage.getItem("rememberedEmail") || ""
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    () => !!localStorage.getItem("rememberedEmail")
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  const [activeFocus, setActiveFocus] = useState({
    email: false,
    password: false,
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleFocus = (field: keyof typeof activeFocus) => {
    setActiveFocus((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: keyof typeof activeFocus) => {
    setActiveFocus((prev) => ({ ...prev, [field]: false }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email, password);
      toast.success("Login efetuado com sucesso!");

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      if (onSuccessLogin) {
        onSuccessLogin();
      }

      if (email.trim().toLowerCase() === "vitorialarissa_11@hotmail.com") {
        navigate("/admin");
      } else {
        navigate("/student");
      }
    } catch (error: unknown) {
      console.error("Erro no login:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Ocorreu um erro durante o login.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden transition-colors duration-300 bg-app text-fg-primary selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Background Futurista (Grade HUD + Orbes de Luz Ambiental) */}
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

      {/* Header Flutuante */}
      <RegisterCardHeader
        siteName="Larissa Vitória: Saúde & Performance"
        darkLogoSrc={darkLogoSrc}
        lightLogoSrc={lightLogoSrc}
        onThemeToggle={(dark) => setIsDarkMode(dark)}
      />

      {/* Conteúdo Central */}
      <main className="flex-1 w-full flex items-center justify-center px-3 sm:px-6 pt-24 sm:pt-32 pb-4 sm:pb-8 relative z-10">
        {/* Card Futurista com Fade Temático + Spotlight */}
        <div
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHoveringCard(true)}
          onMouseLeave={() => setIsHoveringCard(false)}
          className={`group relative w-full max-w-[440px] rounded-2xl sm:rounded-3xl p-[1px] transition-all duration-500 shadow-2xl ${
            isDarkMode
              ? "bg-gradient-to-b from-emerald-500/45 via-[#1f2e24]/80 to-black shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
              : "bg-gradient-to-b from-emerald-400/60 via-emerald-100 to-white shadow-[0_20px_50px_rgba(16,185,129,0.16)]"
          }`}
        >
          {/* Container Interno com Fade: Verde Militar -> Preto (Dark) | Verde -> Branco (Light) */}
          <div
            style={{
              background: isDarkMode
                ? "linear-gradient(155deg, #1b2a20 0%, #101913 48%, #070908 100%)"
                : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 48%, #ffffff 100%)",
            }}
            className="relative w-full h-full rounded-[15px] sm:rounded-[23px] p-5 sm:p-8 md:p-9 backdrop-blur-2xl overflow-hidden transition-all duration-300"
          >
            {/* Feixe de Luz Spotlight que segue o cursor */}
            <div
              className="pointer-events-none absolute -inset-px rounded-[15px] sm:rounded-[23px] transition-opacity duration-300"
              style={{
                opacity: isHoveringCard ? 1 : 0,
                background: isDarkMode
                  ? `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(74, 222, 128, 0.14), transparent 48%)`
                  : `radial-gradient(420px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.18), transparent 48%)`,
              }}
            />

            {/* Linha de Energia Superior */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

            {/* Cantoneiras Táticas Estilo HUD */}
            <span className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-500/70 rounded-tl-sm" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-500/70 rounded-tr-sm" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-bl-sm" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-br-sm" />

            {/* Cabeçalho do Card */}
            <div className="relative mb-6 sm:mb-8">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border mb-2.5 sm:mb-3 ${
                  isDarkMode
                    ? "bg-emerald-950/70 border-emerald-500/30"
                    : "bg-white/80 border-emerald-500/30"
                }`}
              >
                <span
                  className={`text-[9px] sm:text-[10px] font-mono font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] ${
                    isDarkMode ? "text-emerald-300" : "text-emerald-800"
                  }`}
                >
                  Bem-vindo de volta
                </span>
              </div>

              <h2
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.05em] sm:tracking-[0.06em] leading-snug ${
                  isDarkMode
                    ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.22)]"
                    : "text-zinc-900"
                }`}
              >
                Acesse sua{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Conta
                </span>
              </h2>
              <p
                className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Insira suas credenciais para sincronizar seus treinos.
              </p>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="relative space-y-4 sm:space-y-5">
              {/* Campo E-mail */}
              <div className="space-y-1.5 sm:space-y-2">
                <label
                  className={`flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors ${
                    activeFocus.email
                      ? isDarkMode
                        ? "text-emerald-300"
                        : "text-emerald-700"
                      : isDarkMode
                      ? "text-zinc-200"
                      : "text-zinc-800"
                  }`}
                >
                  <span>Endereço de E-mail</span>
                  {activeFocus.email && (
                    <span className="text-[9px] font-mono text-emerald-500 animate-pulse shrink-0">
                      [seu e-mail]
                    </span>
                  )}
                </label>

                <div className="relative flex items-center">
                  <Mail
                    className={`absolute left-3.5 w-4 h-4 pointer-events-none transition-colors duration-300 ${
                      activeFocus.email
                        ? isDarkMode
                          ? "text-emerald-300"
                          : "text-emerald-700"
                        : isDarkMode
                        ? "text-zinc-400"
                        : "text-zinc-500"
                    }`}
                  />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => handleFocus("email")}
                    onBlur={() => handleBlur("email")}
                    placeholder="nome@dominio.com"
                    className={`w-full border rounded-xl py-2.5 sm:py-3 pl-10 pr-4 text-sm transition-all duration-300 focus:outline-none backdrop-blur-sm ${
                      isDarkMode
                        ? "bg-black/55 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(74,222,128,0.18)]"
                        : "bg-white/85 text-zinc-900 placeholder-zinc-400 border-emerald-200 focus:border-emerald-600 focus:shadow-[0_0_20px_rgba(16,185,129,0.16)]"
                    }`}
                    required
                  />
                </div>
              </div>

              {/* Campo Senha */}
              <div className="space-y-1.5 sm:space-y-2">
                <label
                  className={`flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors ${
                    activeFocus.password
                      ? isDarkMode
                        ? "text-emerald-300"
                        : "text-emerald-700"
                      : isDarkMode
                      ? "text-zinc-200"
                      : "text-zinc-800"
                  }`}
                >
                  <span>Senha</span>
                  {activeFocus.password && (
                    <span className="text-[9px] font-mono text-emerald-500 animate-pulse shrink-0">
                      [sua senha]
                    </span>
                  )}
                </label>

                <div className="relative flex items-center">
                  <Lock
                    className={`absolute left-3.5 w-4 h-4 pointer-events-none transition-colors duration-300 ${
                      activeFocus.password
                        ? isDarkMode
                          ? "text-emerald-300"
                          : "text-emerald-700"
                        : isDarkMode
                        ? "text-zinc-400"
                        : "text-zinc-500"
                    }`}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => handleFocus("password")}
                    onBlur={() => handleBlur("password")}
                    placeholder="••••••••"
                    className={`w-full border rounded-xl py-2.5 sm:py-3 pl-10 pr-11 text-sm transition-all duration-300 focus:outline-none backdrop-blur-sm ${
                      isDarkMode
                        ? "bg-black/55 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(74,222,128,0.18)]"
                        : "bg-white/85 text-zinc-900 placeholder-zinc-400 border-emerald-200 focus:border-emerald-600 focus:shadow-[0_0_20px_rgba(16,185,129,0.16)]"
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    className={`absolute right-3.5 transition-colors flex items-center justify-center cursor-pointer ${
                      isDarkMode
                        ? "text-zinc-400 hover:text-emerald-300"
                        : "text-zinc-500 hover:text-emerald-700"
                    }`}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Opções Extras */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm pt-1">
                <label className="flex items-center gap-2 cursor-pointer group/check">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded cursor-pointer accent-emerald-500 border-edge shrink-0"
                  />
                  <span
                    className={`transition-colors ${
                      isDarkMode
                        ? "text-zinc-300 group-hover/check:text-white"
                        : "text-zinc-700 group-hover/check:text-zinc-950"
                    }`}
                  >
                    Lembrar de mim
                  </span>
                </label>

                <button
                  type="button"
                  className={`font-semibold transition-colors cursor-pointer ${
                    isDarkMode
                      ? "text-emerald-300 hover:text-emerald-200"
                      : "text-emerald-700 hover:text-emerald-800"
                  }`}
                >
                  Esqueceu a senha?
                </button>
              </div>

              {/* Botão Principal com Shimmer / Gradiente Futurista */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group/btn relative w-full overflow-hidden rounded-xl py-3 sm:py-3.5 md:py-4 mt-2 font-['Orbitron',sans-serif] font-bold tracking-[0.12em] sm:tracking-[0.16em] text-xs sm:text-sm md:text-base uppercase text-white bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:shadow-[0_0_35px_rgba(16,185,129,0.55)] transition-all duration-300 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />

                <span className="relative flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>AUTENTICANDO...</span>
                    </>
                  ) : (
                    <>
                      <span>ENTRAR NO SISTEMA</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Rodapé do Card (Link para Cadastro) */}
            <div
              className={`text-center mt-5 sm:mt-6 pt-4 sm:pt-5 border-t ${
                isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
              }`}
            >
              <p
                className={`text-xs sm:text-sm ${
                  isDarkMode ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                Ainda não possui acesso?{" "}
                <button
                  type="button"
                  onClick={() => {
                    if (onSwitchToRegister) {
                      onSwitchToRegister();
                    } else {
                      navigate("/register");
                    }
                  }}
                  className={`font-['Orbitron',sans-serif] text-[11px] sm:text-xs font-bold uppercase tracking-wider ml-1 cursor-pointer underline underline-offset-4 transition-colors ${
                    isDarkMode
                      ? "text-emerald-300 hover:text-emerald-200"
                      : "text-emerald-700 hover:text-emerald-800"
                  }`}
                >
                  Criar Conta
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Flutuante */}
      <RegisterCardFooter
        siteName="Larissa Vitória: Saúde & Performance"
        darkLogoSrc={darkLogoSrc}
        lightLogoSrc={lightLogoSrc}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};