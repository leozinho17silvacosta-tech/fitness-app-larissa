import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RegisterCardHeader } from "./Register&LoginHeader";
import { RegisterCardFooter } from "./Register&LoginFooter";
import { useAuth } from "../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";
import RotatingText from "../bits/RotatingText";
import {
  User,
  IdCard,
  Phone,
  ChevronLeft,
  ChevronRight,
  Mail,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  MessageSquare,
  PlayCircle,
  Camera,
  Dumbbell,
  Apple,
  TrendingUp,
  Calendar,
  Timer,
  Award,
  Contrast,
  Flame,
  Zap,
  Crown,
} from "lucide-react";

interface RegisterPageProps {
  onOpenTerms?: () => void;
  onSuccessRegister?: () => void;
  darkLogoSrc?: string;
  lightLogoSrc?: string;
}

interface AppFeature {
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const rotatingHeadlineWords = [
  "Seu Corpo.",
  "Sua Saúde.",
  "Sua Mente.",
  "Sua Auto-estima.",
  "Sua Performance.",
  "Sua Disciplina.",
];

const experienceOptions = [
  {
    value: "iniciante",
    label: "Iniciante",
    subtitle: "Começando agora",
    badge: "LVL 01",
    icon: Flame,
  },
  {
    value: "mediano",
    label: "Intermediário",
    subtitle: "Já treino há algum tempo",
    badge: "LVL 02",
    icon: Zap,
  },
  {
    value: "avancado",
    label: "Avançado",
    subtitle: "Consistente e experiente",
    badge: "LVL 03",
    icon: Crown,
  },
];

const appFeatures: AppFeature[] = [
  {
    name: "Chat com Treinador",
    description:
      "Converse diretamente com sua treinadora em tempo real para orientações e ajustes.",
    icon: MessageSquare,
    tag: "Suporte Direto",
  },
  {
    name: "Vídeos de Exercícios",
    description:
      "Demonstrações em vídeo passo a passo garantindo a execução perfeita e prevenção de lesões.",
    icon: PlayCircle,
    tag: "Qualidade HD",
  },
  {
    name: "Antes e Depois",
    description:
      "Envie fotos de progresso com segurança e acompanhe sua transformação corporal.",
    icon: Camera,
    tag: "Transformação",
  },
  {
    name: "Rotinas Personalizadas",
    description:
      "Planos de força e cardio feitos especificamente para seus objetivos.",
    icon: Dumbbell,
    tag: "Personalizado",
  },
  {
    name: "Calculadora de Macros",
    description:
      "Monitore calorias diárias, proteínas e ingestão de água para alimentar seu desempenho.",
    icon: Apple,
    tag: "Dieta e Energia",
  },
  {
    name: "Histórico de Treinos",
    description:
      "Acompanhe seus treinos finalizados e metas pessoais alcançadas.",
    icon: TrendingUp,
    tag: "Histórico",
  },
  {
    name: "Calendário Inteligente",
    description:
      "Organize seus treinos semanais, dias de descanso e sessões de cardio sem esforço.",
    icon: Calendar,
    tag: "Agenda",
  },
  {
    name: "Cronômetro de Descanso",
    description:
      "Temporizador de intervalos personalizável para otimizar a recuperação entre as séries.",
    icon: Timer,
    tag: "Eficiência",
  },
  {
    name: "Conquistas e Sequências",
    description:
      "Mantenha-se motivado desbloqueando conquistas e mantendo sequências de treino.",
    icon: Award,
    tag: "Gamificação",
  },
  {
    name: "Tema Duplo",
    description:
      "Alterne entre os modos claro e modo escuro, de acordo com sua preferência.",
    icon: Contrast,
    tag: "Interface",
  },
];

function formatPhoneInput(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, "").slice(0, 11);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;

  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);

  if (rest.length <= 4) {
    return `(${ddd}) ${rest}`;
  }

  const firstPartLength = digits.length === 11 ? 5 : 4;
  const firstPart = rest.slice(0, firstPartLength);
  const secondPart = rest.slice(firstPartLength);

  if (!secondPart) {
    return `(${ddd}) ${firstPart}`;
  }

  return `(${ddd}) ${firstPart} - ${secondPart}`;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onOpenTerms,
  onSuccessRegister,
  darkLogoSrc,
  lightLogoSrc,
}) => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("iniciante");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(0);
  const [slideDirection, setSlideDirection] = useState<"next" | "prev">("next");
  const [carouselAnimKey, setCarouselAnimKey] = useState(0);
  const [isSlideVisible, setIsSlideVisible] = useState(true);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return (
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
  });

  const [activeFocus, setActiveFocus] = useState({
    firstName: false,
    surname: false,
    phone: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  const [carouselTilt, setCarouselTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glowX: 50,
    glowY: 50,
    active: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleCarouselCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 10;
    const rotateX = -((y - centerY) / centerY) * 10;

    setCarouselTilt({
      rotateX,
      rotateY,
      glowX: (x / rect.width) * 100,
      glowY: (y / rect.height) * 100,
      active: true,
    });
  };

  const handleCarouselCardLeave = () => {
    setCarouselTilt({
      rotateX: 0,
      rotateY: 0,
      glowX: 50,
      glowY: 50,
      active: false,
    });
  };

  const handleFocus = (field: keyof typeof activeFocus) => {
    setActiveFocus((prev) => ({ ...prev, [field]: true }));
  };

  const handleBlur = (field: keyof typeof activeFocus) => {
    setActiveFocus((prev) => ({ ...prev, [field]: false }));
  };

  const checkPasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass)
      return {
        score,
        label: "Vazio",
        color: "bg-transparent",
        text: isDarkMode ? "text-zinc-400" : "text-zinc-600",
      };

    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 1:
        return {
          score,
          label: "Fraca",
          color: "bg-red-500",
          text: "text-red-500",
        };
      case 2:
        return {
          score,
          label: "Razoável",
          color: "bg-orange-500",
          text: "text-orange-500",
        };
      case 3:
        return {
          score,
          label: "Boa",
          color: "bg-amber-400",
          text: isDarkMode ? "text-amber-300" : "text-amber-600",
        };
      case 4:
        return {
          score,
          label: "Forte",
          color: "bg-emerald-500",
          text: isDarkMode ? "text-emerald-300" : "text-emerald-700",
        };
      default:
        return {
          score,
          label: "Muito Fraca",
          color: "bg-red-600",
          text: "text-red-600",
        };
    }
  };

  const passwordStrength = checkPasswordStrength(password);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const triggerSlideChange = (
    getNextIndex: (prev: number) => number,
    direction: "next" | "prev"
  ) => {
    handleCarouselCardLeave();
    setSlideDirection(direction);
    setIsSlideVisible(false);

    window.setTimeout(() => {
      setCurrentFeature((prev) => getNextIndex(prev));
      setCarouselAnimKey((prev) => prev + 1);
      requestAnimationFrame(() => {
        setIsSlideVisible(true);
      });
    }, 130);
  };

  const prevFeature = () => {
    triggerSlideChange(
      (prev) => (prev === 0 ? appFeatures.length - 1 : prev - 1),
      "prev"
    );
  };

  const nextFeature = () => {
    triggerSlideChange(
      (prev) => (prev === appFeatures.length - 1 ? 0 : prev + 1),
      "next"
    );
  };

  const selectFeature = (idx: number) => {
    if (idx === currentFeature) return;
    const direction = idx > currentFeature ? "next" : "prev";
    triggerSlideChange(() => idx, direction);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanPhone = phone.replace(/\D/g, "");

    if (
      !firstName ||
      !surname ||
      !cleanPhone ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }
    if (cleanPhone.length < 10) {
      toast.error("Informe um telefone válido com DDD.");
      return;
    }
    if (passwordStrength.score < 3) {
      toast.error(
        "Por favor, crie uma senha mais forte (inclua maiúsculas, números ou símbolos)."
      );
      return;
    }
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem.");
      return;
    }
    if (!agreeTerms) {
      toast.error("Você deve concordar com os Termos de Protocolo.");
      return;
    }

    setIsSubmitting(true);

    try {
      const fullName = `${firstName} ${surname}`.trim();
      await register(email, password, fullName, cleanPhone, experienceLevel);
      toast.success("Conta criada com sucesso!");

      if (onSuccessRegister) {
        onSuccessRegister();
      } else {
        navigate("/student");
      }
    } catch (error: unknown) {
      console.error("Erro no registro:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Ocorreu um erro durante o registro.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (
    isFocused: boolean,
    hasRightIcon = false,
    statusBorder?: "match" | "mismatch"
  ) => {
    let borderStyle = isDarkMode
      ? isFocused
        ? "border-emerald-400 shadow-[0_0_20px_rgba(74,222,128,0.18)]"
        : "border-emerald-900/80"
      : isFocused
      ? "border-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.16)]"
      : "border-emerald-200";

    if (statusBorder === "match") {
      borderStyle = isDarkMode
        ? "border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.22)]"
        : "border-emerald-600 shadow-[0_0_18px_rgba(16,185,129,0.18)]";
    } else if (statusBorder === "mismatch") {
      borderStyle =
        "border-rose-500/90 shadow-[0_0_20px_rgba(244,63,94,0.2)]";
    }

    return `w-full border rounded-xl py-2.5 sm:py-3 pl-10 ${
      hasRightIcon ? "pr-11" : "pr-4"
    } text-sm transition-all duration-300 focus:outline-none backdrop-blur-sm ${
      isDarkMode
        ? `bg-black/55 text-white placeholder-zinc-500 ${borderStyle}`
        : `bg-white/85 text-zinc-900 placeholder-zinc-400 ${borderStyle}`
    }`;
  };

  const labelClass = (isFocused: boolean) =>
    `flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors ${
      isFocused
        ? isDarkMode
          ? "text-emerald-300"
          : "text-emerald-700"
        : isDarkMode
        ? "text-zinc-200"
        : "text-zinc-800"
    }`;

  const iconClass = (isFocused: boolean) =>
    `absolute left-3.5 w-4 h-4 pointer-events-none transition-colors duration-300 ${
      isFocused
        ? isDarkMode
          ? "text-emerald-300"
          : "text-emerald-700"
        : isDarkMode
        ? "text-zinc-400"
        : "text-zinc-500"
    }`;

  const activeFeatureItem = appFeatures[currentFeature];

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

      {/* Header Flutuante */}
      <RegisterCardHeader
        siteName="Larissa Vitória: Saúde & Performance"
        darkLogoSrc={darkLogoSrc}
        lightLogoSrc={lightLogoSrc}
        onThemeToggle={(dark) => setIsDarkMode(dark)}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgb(var(--bg-surface))",
            color: "rgb(var(--fg-primary))",
            border: "1px solid rgb(var(--edge))",
          },
        }}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 px-2.5 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-4 sm:pb-8 relative z-10 items-center">
        {/* Headline + Carrossel 3D (visível no mobile e no desktop) */}
        <section className="order-1 lg:order-1 lg:col-span-5 flex flex-col items-center justify-center space-y-7 sm:space-y-9 lg:space-y-12 px-1 sm:px-2 text-center">
          <div className="space-y-3 sm:space-y-4 max-w-md mx-auto flex flex-col items-center">
            <h1
              className={`font-['Orbitron',sans-serif] font-extrabold leading-[1.15] tracking-[0.03em] uppercase text-center ${
                isDarkMode
                  ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                  : "text-zinc-900"
              }`}
            >
              <span className="block text-2xl sm:text-4xl xl:text-[42px]">
                Transforme
              </span>
              <span className="block min-h-[1.3em] overflow-hidden text-xl sm:text-3xl xl:text-[36px] tracking-[0.02em] mt-1">
                <RotatingText
                  texts={rotatingHeadlineWords}
                  rotationInterval={2300}
                  mainClassName="inline-flex justify-center whitespace-nowrap"
                  elementLevelClassName="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 bg-clip-text text-transparent whitespace-nowrap"
                />
              </span>
            </h1>

            <p
              className={`text-xs sm:text-sm leading-relaxed text-center max-w-sm ${
                isDarkMode ? "text-zinc-300" : "text-zinc-700"
              }`}
            >
              Eleve sua saúde e performance com ferramentas inteligentes de
              treino, acompanhamento especializado e estratégias personalizadas
              para alcançar seu melhor desempenho.
            </p>
          </div>

          {/* Carrossel de Recursos com Transição Suave + Hover 3D */}
          <div className="w-full max-w-sm mx-auto space-y-3">
            <div className="flex items-center gap-2 sm:gap-3 [perspective:1100px]">
              <button
                type="button"
                onClick={prevFeature}
                className={`z-20 p-2 sm:p-2.5 rounded-xl border transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center shrink-0 backdrop-blur-md ${
                  isDarkMode
                    ? "bg-black/60 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                    : "bg-white/85 border-emerald-200 text-zinc-800 hover:border-emerald-600 hover:text-emerald-700"
                }`}
                aria-label="Recurso anterior"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {(() => {
                const FeatureIcon = activeFeatureItem.icon;

                const enterOffset =
                  slideDirection === "next" ? "translate-x-5" : "-translate-x-5";
                const exitOffset =
                  slideDirection === "next" ? "-translate-x-5" : "translate-x-5";

                const slideMotionClass = isSlideVisible
                  ? "opacity-100 translate-x-0 scale-100"
                  : `opacity-0 ${exitOffset} scale-[0.96]`;

                return (
                  <div
                    key={`${activeFeatureItem.name}-${carouselAnimKey}`}
                    onMouseMove={handleCarouselCardMove}
                    onMouseLeave={handleCarouselCardLeave}
                    style={{
                      background: isDarkMode
                        ? "linear-gradient(155deg, #1b2a20 0%, #101913 55%, #070908 100%)"
                        : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 55%, #ffffff 100%)",
                      transform: isSlideVisible
                        ? carouselTilt.active
                          ? `scale(1.03) rotateX(${carouselTilt.rotateX}deg) rotateY(${carouselTilt.rotateY}deg)`
                          : "scale(1) rotateX(0deg) rotateY(0deg)"
                        : undefined,
                      transformStyle: "preserve-3d",
                    }}
                    className={`relative flex-1 min-h-[225px] sm:min-h-[260px] p-4 sm:p-6 flex flex-col items-center justify-between text-center border rounded-2xl overflow-hidden transition-all duration-300 ease-out ${
                      !isSlideVisible ? enterOffset : ""
                    } ${slideMotionClass} ${
                      isDarkMode
                        ? "border-emerald-400/50 shadow-[0_18px_40px_rgba(16,185,129,0.24)]"
                        : "border-emerald-400/75 shadow-[0_16px_34px_rgba(16,185,129,0.18)]"
                    }`}
                  >
                    <div
                      className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
                      style={{
                        opacity: carouselTilt.active ? 1 : 0,
                        background: `radial-gradient(circle at ${carouselTilt.glowX}% ${carouselTilt.glowY}%, rgba(52, 211, 153, 0.24), transparent 65%)`,
                      }}
                    />

                    <div
                      className={`relative z-10 p-3 sm:p-3.5 flex items-center justify-center rounded-xl border transition-transform duration-300 ${
                        isSlideVisible
                          ? "scale-100 translate-y-0"
                          : "scale-90 translate-y-1"
                      } ${
                        isDarkMode
                          ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                          : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                      }`}
                    >
                      <FeatureIcon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>

                    <div
                      className={`relative z-10 flex-1 flex flex-col justify-center my-2.5 sm:my-3 transition-all duration-300 delay-75 ${
                        isSlideVisible
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-2"
                      }`}
                    >
                      <h3
                        className={`font-['Orbitron',sans-serif] text-[11px] sm:text-xs font-bold tracking-[0.06em] mb-1.5 uppercase ${
                          isDarkMode ? "text-white" : "text-zinc-900"
                        }`}
                      >
                        {activeFeatureItem.name}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          isDarkMode ? "text-zinc-300" : "text-zinc-700"
                        }`}
                      >
                        {activeFeatureItem.description}
                      </p>
                    </div>

                    <span
                      className={`relative z-10 text-[10px] font-mono font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full border transition-all duration-300 delay-100 ${
                        isSlideVisible
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-90"
                      } ${
                        isDarkMode
                          ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/30"
                          : "bg-white/90 text-emerald-800 border-emerald-500/30"
                      }`}
                    >
                      {activeFeatureItem.tag}
                    </span>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={nextFeature}
                className={`z-20 p-2 sm:p-2.5 rounded-xl border transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center shrink-0 backdrop-blur-md ${
                  isDarkMode
                    ? "bg-black/60 border-emerald-900/80 text-zinc-200 hover:border-emerald-400 hover:text-emerald-300"
                    : "bg-white/85 border-emerald-200 text-zinc-800 hover:border-emerald-600 hover:text-emerald-700"
                }`}
                aria-label="Próximo recurso"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Indicadores do Carrossel */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {appFeatures.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => selectFeature(idx)}
                  aria-label={`Ver ${item.name}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentFeature
                      ? "w-6 bg-emerald-400"
                      : isDarkMode
                      ? "w-1.5 bg-zinc-700 hover:bg-zinc-500"
                      : "w-1.5 bg-emerald-200 hover:bg-emerald-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Card de Cadastro Futurista */}
        <section className="order-2 lg:order-2 lg:col-span-7 flex items-center justify-center w-full">
          <div
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHoveringCard(true)}
            onMouseLeave={() => setIsHoveringCard(false)}
            className={`group relative w-full max-w-xl rounded-2xl sm:rounded-3xl p-[1px] transition-all duration-500 shadow-2xl ${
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
              className="relative w-full h-full rounded-[15px] sm:rounded-[23px] p-4 sm:p-8 md:p-10 backdrop-blur-2xl overflow-hidden transition-all duration-300"
            >
              <div
                className="pointer-events-none absolute -inset-px rounded-[15px] sm:rounded-[23px] transition-opacity duration-300"
                style={{
                  opacity: isHoveringCard ? 1 : 0,
                  background: isDarkMode
                    ? `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, rgba(74, 222, 128, 0.14), transparent 48%)`
                    : `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.18), transparent 48%)`,
                }}
              />

              <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

              <span className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 w-2.5 h-2.5 border-t-2 border-l-2 border-emerald-500/70 rounded-tl-sm" />
              <span className="pointer-events-none absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-2.5 h-2.5 border-t-2 border-r-2 border-emerald-500/70 rounded-tr-sm" />
              <span className="pointer-events-none absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 w-2.5 h-2.5 border-b-2 border-l-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-bl-sm" />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 w-2.5 h-2.5 border-b-2 border-r-2 border-emerald-600/60 dark:border-emerald-400/50 rounded-br-sm" />

              <div className="relative mb-5 sm:mb-8">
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
                    Novo Cadastro
                  </span>
                </div>

                <h2
                  className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.05em] sm:tracking-[0.06em] leading-snug ${
                    isDarkMode
                      ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.22)]"
                      : "text-zinc-900"
                  }`}
                >
                  Comece sua{" "}
                  <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                    Jornada
                  </span>
                </h2>
                <p
                  className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                    isDarkMode ? "text-zinc-300" : "text-zinc-700"
                  }`}
                >
                  Preencha seus dados para liberar seu plano e acompanhamento.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="relative space-y-4 sm:space-y-5"
                noValidate
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <label className={labelClass(activeFocus.firstName)}>
                      <span>Primeiro Nome</span>
                    </label>
                    <div className="relative flex items-center">
                      <User className={iconClass(activeFocus.firstName)} />
                      <input
                        type="text"
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        onFocus={() => handleFocus("firstName")}
                        onBlur={() => handleBlur("firstName")}
                        placeholder="Digite seu primeiro nome"
                        className={inputClass(activeFocus.firstName)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <label className={labelClass(activeFocus.surname)}>
                      <span>Sobrenome</span>
                    </label>
                    <div className="relative flex items-center">
                      <IdCard className={iconClass(activeFocus.surname)} />
                      <input
                        type="text"
                        autoComplete="family-name"
                        value={surname}
                        onChange={(e) => setSurname(e.target.value)}
                        onFocus={() => handleFocus("surname")}
                        onBlur={() => handleBlur("surname")}
                        placeholder="Digite seu sobrenome"
                        className={inputClass(activeFocus.surname)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Telefone com máscara dinâmica ao digitar: (DD) XXXX - XXXX / (DD) XXXXX - XXXX */}
                <div className="space-y-1.5 sm:space-y-2">
                  <label className={labelClass(activeFocus.phone)}>
                    <span>Telefone / WhatsApp</span>
                  </label>
                  <div className="relative flex items-center">
                    <Phone className={iconClass(activeFocus.phone)} />
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                      onFocus={() => handleFocus("phone")}
                      onBlur={() => handleBlur("phone")}
                      placeholder="(00) 0000 - 0000"
                      className={inputClass(activeFocus.phone)}
                      required
                    />
                  </div>
                </div>

                {/* Seletor Moderno de Nível de Treino */}
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      className={`text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase ${
                        isDarkMode ? "text-zinc-200" : "text-zinc-800"
                      }`}
                    >
                      Nível de Treino
                    </label>
                    <span
                      className={`text-[9px] sm:text-[10px] font-mono uppercase tracking-wider shrink-0 ${
                        isDarkMode ? "text-emerald-400" : "text-emerald-700"
                      }`}
                    >
                      {
                        experienceOptions.find(
                          (opt) => opt.value === experienceLevel
                        )?.badge
                      }
                    </span>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Nível de treino"
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5"
                  >
                    {experienceOptions.map((option) => {
                      const OptionIcon = option.icon;
                      const isSelected = experienceLevel === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setExperienceLevel(option.value)}
                          className={`group/opt relative flex flex-col items-start justify-between p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                            isSelected
                              ? isDarkMode
                                ? "bg-emerald-950/80 border-emerald-400 text-white shadow-[0_0_22px_rgba(52,211,153,0.22)] sm:-translate-y-0.5"
                                : "bg-white border-emerald-600 text-zinc-900 shadow-[0_8px_22px_rgba(16,185,129,0.2)] sm:-translate-y-0.5"
                              : isDarkMode
                              ? "bg-black/45 border-emerald-950/90 text-zinc-300 hover:border-emerald-700/80 hover:bg-emerald-950/35"
                              : "bg-white/65 border-emerald-200/90 text-zinc-700 hover:border-emerald-400 hover:bg-white/90"
                          }`}
                        >
                          {isSelected && (
                            <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400" />
                          )}

                          <div className="w-full flex items-center justify-between mb-1 sm:mb-1.5">
                            <span
                              className={`p-1.5 rounded-lg transition-colors ${
                                isSelected
                                  ? isDarkMode
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-emerald-500/15 text-emerald-700"
                                  : isDarkMode
                                  ? "bg-zinc-900 text-zinc-400 group-hover/opt:text-emerald-300"
                                  : "bg-emerald-50 text-zinc-500 group-hover/opt:text-emerald-700"
                              }`}
                            >
                              <OptionIcon className="w-3.5 h-3.5" />
                            </span>

                            <span
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                isSelected
                                  ? isDarkMode
                                    ? "bg-emerald-400/20 text-emerald-300"
                                    : "bg-emerald-600/15 text-emerald-800"
                                  : isDarkMode
                                  ? "bg-zinc-900/90 text-zinc-500"
                                  : "bg-emerald-100/80 text-zinc-500"
                              }`}
                            >
                              {option.badge}
                            </span>
                          </div>

                          <div>
                            <div className="font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                              {option.label}
                            </div>
                            <div
                              className={`text-[10px] mt-0.5 leading-snug ${
                                isSelected
                                  ? isDarkMode
                                    ? "text-emerald-200/90"
                                    : "text-zinc-600"
                                  : isDarkMode
                                  ? "text-zinc-400"
                                  : "text-zinc-500"
                              }`}
                            >
                              {option.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <label className={labelClass(activeFocus.email)}>
                    <span>Endereço de E-mail</span>
                  </label>
                  <div className="relative flex items-center">
                    <Mail className={iconClass(activeFocus.email)} />
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => handleFocus("email")}
                      onBlur={() => handleBlur("email")}
                      placeholder="nome@dominio.com"
                      className={inputClass(activeFocus.email)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 items-start">
                  <div className="space-y-1.5 sm:space-y-2">
                    <label className={labelClass(activeFocus.password)}>
                      <span>Senha</span>
                    </label>
                    <div className="relative flex items-center">
                      <Lock className={iconClass(activeFocus.password)} />
                      <input
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => handleFocus("password")}
                        onBlur={() => handleBlur("password")}
                        placeholder="••••••••"
                        className={inputClass(activeFocus.password, true)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3.5 transition-colors flex items-center justify-center cursor-pointer ${
                          isDarkMode
                            ? "text-zinc-400 hover:text-emerald-300"
                            : "text-zinc-500 hover:text-emerald-700"
                        }`}
                        aria-label={
                          showPassword ? "Ocultar senha" : "Mostrar senha"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {password && (
                      <div className="pt-1 space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-mono font-semibold tracking-wider uppercase">
                          <span
                            className={
                              isDarkMode ? "text-zinc-400" : "text-zinc-600"
                            }
                          >
                            Segurança:
                          </span>
                          <span className={passwordStrength.text}>
                            {passwordStrength.label}
                          </span>
                        </div>
                        <div
                          className={`h-1.5 w-full rounded-full flex gap-1 p-[1px] overflow-hidden border ${
                            isDarkMode
                              ? "bg-black/60 border-emerald-900/70"
                              : "bg-white/80 border-emerald-200"
                          }`}
                        >
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-full flex-1 transition-all duration-500 rounded-full ${
                                step <= passwordStrength.score
                                  ? passwordStrength.color
                                  : "bg-transparent"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <label className={labelClass(activeFocus.confirmPassword)}>
                      <span>Confirmar Senha</span>
                    </label>
                    <div className="relative flex items-center">
                      <ShieldCheck
                        className={
                          passwordsMismatch
                            ? "absolute left-3.5 w-4 h-4 pointer-events-none text-rose-500 transition-colors duration-300"
                            : passwordsMatch
                            ? "absolute left-3.5 w-4 h-4 pointer-events-none text-emerald-400 transition-colors duration-300"
                            : iconClass(activeFocus.confirmPassword)
                        }
                      />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        onFocus={() => handleFocus("confirmPassword")}
                        onBlur={() => handleBlur("confirmPassword")}
                        placeholder="••••••••"
                        className={inputClass(
                          activeFocus.confirmPassword,
                          true,
                          passwordsMatch
                            ? "match"
                            : passwordsMismatch
                            ? "mismatch"
                            : undefined
                        )}
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className={`absolute right-3.5 transition-colors flex items-center justify-center cursor-pointer ${
                          isDarkMode
                            ? "text-zinc-400 hover:text-emerald-300"
                            : "text-zinc-500 hover:text-emerald-700"
                        }`}
                        aria-label={
                          showConfirmPassword
                            ? "Ocultar confirmação de senha"
                            : "Mostrar confirmação de senha"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {passwordsMatch && (
                      <p
                        className={`flex items-center gap-1.5 text-[11px] font-medium pt-0.5 ${
                          isDarkMode ? "text-emerald-300" : "text-emerald-700"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>As senhas coincidem!</span>
                      </p>
                    )}

                    {passwordsMismatch && (
                      <p
                        className={`flex items-center gap-1.5 text-[11px] font-medium pt-0.5 ${
                          isDarkMode ? "text-rose-400" : "text-rose-600"
                        }`}
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>As senhas não coincidem.</span>
                      </p>
                    )}
                  </div>
                </div>

                <label className="flex items-start sm:items-center gap-2.5 sm:gap-3 cursor-pointer group/check pt-1">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 sm:mt-0 rounded cursor-pointer accent-emerald-500 shrink-0"
                    required
                  />
                  <span
                    className={`text-xs sm:text-sm transition-colors leading-snug sm:leading-tight ${
                      isDarkMode
                        ? "text-zinc-300 group-hover/check:text-white"
                        : "text-zinc-700 group-hover/check:text-zinc-950"
                    }`}
                  >
                    Concordo com os{" "}
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenTerms) {
                          onOpenTerms();
                        } else {
                          navigate("/terms");
                        }
                      }}
                      className={`font-semibold underline underline-offset-2 cursor-pointer transition-colors ${
                        isDarkMode
                          ? "text-emerald-300 hover:text-emerald-200"
                          : "text-emerald-700 hover:text-emerald-800"
                      }`}
                    >
                      Termos de Protocolo
                    </button>{" "}
                    e Política de Privacidade.
                  </span>
                </label>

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
                        <span>CRIANDO CONTA...</span>
                      </>
                    ) : (
                      <>
                        <span>CRIAR CONTA</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </>
                    )}
                  </span>
                </button>
              </form>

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
                  Já é um membro?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className={`font-['Orbitron',sans-serif] text-[11px] sm:text-xs font-bold uppercase tracking-wider ml-1 cursor-pointer underline underline-offset-4 transition-colors ${
                      isDarkMode
                        ? "text-emerald-300 hover:text-emerald-200"
                        : "text-emerald-700 hover:text-emerald-800"
                    }`}
                  >
                    Entrar
                  </button>
                </p>
              </div>
            </div>
          </div>
        </section>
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