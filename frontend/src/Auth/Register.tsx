import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RegisterCardHeader } from "./Register&LoginHeader";
import { useAuth } from "../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";

interface RegisterPageProps {
  onOpenTerms?: () => void;
  onSuccessRegister?: () => void;
  logoSrc?: string;
}

interface AppFeature {
  name: string;
  description: string;
  icon: string;
  tag: string;
}

const appFeatures: AppFeature[] = [
  {
    name: "Chat com Treinador",
    description:
      "Converse diretamente com sua treinadora  em tempo real para orientações e ajustes.",
    icon: "chat",
    tag: "Suporte Direto",
  },
  {
    name: "Vídeos de Exercícios",
    description:
      "Demonstrações em vídeo passo a passo garantindo a execução perfeita e prevenção de lesões.",
    icon: "play_circle",
    tag: "Qualidade HD",
  },
  {
    name: "Antes e Depois",
    description:
      "Envie fotos de progresso com segurança e acompanhe sua transformação corporal.",
    icon: "photo_camera",
    tag: "Transformação",
  },
  {
    name: "Rotinas Personalizadas",
    description:
      "Planos de força e cardio feitos especificamente para seus objetivos.",
    icon: "fitness_center",
    tag: "Personalizado",
  },
  {
    name: "Calculadora de Macros",
    description:
      "Monitore calorias diárias, proteínas e ingestão de água para alimentar seu desempenho.",
    icon: "nutrition",
    tag: "Dieta e Energia",
  },
  {
    name: "Histórico de Treinos",
    description:
      "Acompanhe seus treinos finalizados e metas pessoais alcançadas.",
    icon: "trending_up",
    tag: "Histórico",
  },
  {
    name: "Calendário Inteligente",
    description:
      "Organize seus treinos semanais, dias de descanso e sessões de cardio sem esforço.",
    icon: "calendar_month",
    tag: "Agenda",
  },
  {
    name: "Cronômetro de Descanso",
    description:
      "Temporizador de intervalos personalizável para otimizar a recuperação entre as séries.",
    icon: "timer",
    tag: "Eficiência",
  },
  {
    name: "Conquistas e Sequências",
    description:
      "Mantenha-se motivado desbloqueando conquistas e mantendo sequências de treino.",
    icon: "military_tech",
    tag: "Gamificação",
  },
  {
    name: "Tema Duplo",
    description:
      "Alterne entre os modos claro e modo escuro, de acordo com sua preferência.",
    icon: "contrast",
    tag: "Interface",
  },
];

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onOpenTerms,
  onSuccessRegister,
  logoSrc,
}) => {
  const navigate = useNavigate();
  const { register } = useAuth();

  // Form States
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("iniciante");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Interface States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(0);

  const [activeFocus, setActiveFocus] = useState({
    firstName: false,
    surname: false,
    phone: false,
    experienceLevel: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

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
        text: "text-fg-muted",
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
          color: "bg-yellow-500",
          text: "text-yellow-500",
        };
      case 4:
        return { score, label: "Forte", color: "bg-brand", text: "text-brand" };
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

  const prevFeature = () => {
    setCurrentFeature((prev) =>
      prev === 0 ? appFeatures.length - 1 : prev - 1,
    );
  };

  const nextFeature = () => {
    setCurrentFeature((prev) =>
      prev === appFeatures.length - 1 ? 0 : prev + 1,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !firstName ||
      !surname ||
      !phone ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }
    if (passwordStrength.score < 3) {
      toast.error(
        "Por favor, crie uma senha mais forte (inclua maiúsculas, números ou símbolos).",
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
      await register(email, password, fullName, phone, experienceLevel);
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

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 md:p-8 relative overflow-x-hidden transition-colors duration-300 bg-app text-fg-primary">
      <RegisterCardHeader
        siteName="Larissa Vitória: Saúde & Performance"
        logoSrc={logoSrc}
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

      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-20 sm:mt-24 relative z-10">
        {/* Left Carousel (Hidden on mobile, visible from lg onwards) */}
        <section className="lg:col-span-5 hidden lg:flex flex-col justify-center space-y-4 pr-4">
          <div className="space-y-3">
            <h1 className="text-5xl font-black leading-none tracking-tight">
              TRANSFORME SEU <br />
              <span className="text-brand">CORPO E SUA SAÚDE.</span>
            </h1>
            <p className="text-base font-normal leading-relaxed text-fg-muted">
              Eleve sua saúde e performance com ferramentas inteligentes de
              treino, acompanhamento especializado e estratégias personalizadas
              para alcançar seu melhor desempenho.
            </p>
          </div>

          <div className="relative flex items-center justify-center w-full h-[320px] gap-2">
            <button
              type="button"
              onClick={prevFeature}
              className="z-30 p-2 rounded-full border transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center bg-surface border-edge text-fg-primary hover:text-brand"
              aria-label="Recurso anterior"
            >
              <span className="material-symbols-outlined text-[24px]">
                chevron_left
              </span>
            </button>

            <div className="relative w-full h-full flex items-center justify-center overflow-hidden [perspective:1000px]">
              {appFeatures.map((feature, index) => {
                const offset =
                  (index - currentFeature + appFeatures.length) %
                  appFeatures.length;
                let adjustedOffset = offset;
                if (offset > appFeatures.length / 2)
                  adjustedOffset = offset - appFeatures.length;
                const isActive = adjustedOffset === 0;

                return (
                  <div
                    key={feature.name}
                    className={`absolute w-[220px] h-[260px] p-6 flex flex-col items-center justify-between border transition-all duration-500 ease-out rounded-xl ${
                      isActive
                        ? "bg-surface border-brand shadow-[0_0_30px_rgba(85,107,47,0.25)]"
                        : "bg-surface/40 border-edge/40"
                    }`}
                    style={{
                      transform: `translateX(${
                        adjustedOffset * 150
                      }px) scale(${isActive ? 1 : 0.75}) rotateY(${
                        adjustedOffset * 30
                      }deg)`,
                      opacity: Math.abs(adjustedOffset) > 1 ? 0 : 1,
                      zIndex: 10 - Math.abs(adjustedOffset),
                      filter: isActive ? "none" : "blur(1px) brightness(0.4)",
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    <div
                      className={`p-4 flex items-center justify-center rounded-lg transition-colors duration-300 ${
                        isActive
                          ? "bg-brand/20 text-brand"
                          : "bg-app text-fg-muted/40"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[36px]">
                        {feature.icon}
                      </span>
                    </div>

                    <div className="text-center flex-1 flex flex-col justify-center mt-3">
                      <h3
                        className={`text-lg font-extrabold tracking-tight mb-1 uppercase ${
                          isActive ? "text-fg-primary" : "text-fg-muted/60"
                        }`}
                      >
                        {feature.name}
                      </h3>
                      <p
                        className={`text-[11px] leading-relaxed ${
                          isActive ? "text-fg-muted opacity-100" : "opacity-0"
                        }`}
                      >
                        {feature.description}
                      </p>
                    </div>

                    {isActive && (
                      <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-brand/10 text-brand border-brand/30">
                        {feature.tag}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={nextFeature}
              className="z-30 p-2 rounded-full border transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center bg-surface border-edge text-fg-primary hover:text-brand"
              aria-label="Próximo recurso"
            >
              <span className="material-symbols-outlined text-[24px]">
                chevron_right
              </span>
            </button>
          </div>
        </section>

        {/* Register Form */}
        <section className="lg:col-span-7 flex items-center justify-center w-full">
          <div className="w-full max-w-xl border p-5 sm:p-8 md:p-10 shadow-2xl relative z-20 rounded-2xl bg-surface border-edge text-fg-primary">
            <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-brand via-emerald-600 to-transparent"></div>

            <div className="mb-6 sm:mb-8">
              <div className="text-[12px] font-extrabold tracking-widest mb-2 uppercase text-brand">
                ACESSO DE MEMBRO
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase">
                COMECE SUA JORNADA
              </h2>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 sm:space-y-5"
              noValidate
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                      activeFocus.firstName ? "text-brand" : "text-fg-muted"
                    }`}
                  >
                    PRIMEIRO NOME
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                      person
                    </span>
                    <input
                      type="text"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      onFocus={() => handleFocus("firstName")}
                      onBlur={() => handleBlur("firstName")}
                      placeholder="Digite seu primeiro nome"
                      className="w-full border rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                      activeFocus.surname ? "text-brand" : "text-fg-muted"
                    }`}
                  >
                    SOBRENOME
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                      badge
                    </span>
                    <input
                      type="text"
                      autoComplete="family-name"
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      onFocus={() => handleFocus("surname")}
                      onBlur={() => handleBlur("surname")}
                      placeholder="Digite seu sobrenome"
                      className="w-full border rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Telefone */}
              <div className="space-y-2">
                <label
                  className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                    activeFocus.phone ? "text-brand" : "text-fg-muted"
                  }`}
                >
                  TELEFONE / WHATSAPP
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                    phone
                  </span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onFocus={() => handleFocus("phone")}
                    onBlur={() => handleBlur("phone")}
                    placeholder="(00) 00000-0000"
                    className="w-full border rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                    required
                  />
                </div>
              </div>

              {/* Nível de Treino */}
              <div className="space-y-2">
                <label
                  className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                    activeFocus.experienceLevel ? "text-brand" : "text-fg-muted"
                  }`}
                >
                  NÍVEL DE TREINO
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                    signal_cellular_alt
                  </span>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    onFocus={() => handleFocus("experienceLevel")}
                    onBlur={() => handleBlur("experienceLevel")}
                    className="w-full border rounded-lg py-3 pl-10 pr-10 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary focus:border-brand cursor-pointer appearance-none truncate"
                    required
                  >
                    <option value="iniciante">
                      Iniciante (Começando agora)
                    </option>
                    <option value="mediano">
                      Intermediário (Já treino há algum tempo)
                    </option>
                    <option value="avancado">
                      Avançado (Consistente e experiente)
                    </option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 text-[20px] pointer-events-none text-fg-muted">
                    expand_more
                  </span>
                </div>
              </div>

              {/* E-mail */}
              <div className="space-y-2">
                <label
                  className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                    activeFocus.email ? "text-brand" : "text-fg-muted"
                  }`}
                >
                  ENDEREÇO DE E-MAIL
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                    mail
                  </span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => handleFocus("email")}
                    onBlur={() => handleBlur("email")}
                    placeholder="nome@dominio.com"
                    className="w-full border rounded-lg py-3 pl-10 pr-4 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                    required
                  />
                </div>
              </div>

              {/* Senhas Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                      activeFocus.password ? "text-brand" : "text-fg-muted"
                    }`}
                  >
                    SENHA
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                      lock
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => handleFocus("password")}
                      onBlur={() => handleBlur("password")}
                      placeholder="••••••••"
                      className="w-full border rounded-lg py-3 pl-10 pr-10 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 transition-colors flex items-center justify-center cursor-pointer text-fg-muted hover:text-brand"
                      aria-label={
                        showPassword ? "Ocultar senha" : "Mostrar senha"
                      }
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>

                  {password && (
                    <div className="pt-1 space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-extrabold tracking-wider uppercase">
                        <span className="text-fg-muted">
                          Nível de Segurança:
                        </span>
                        <span className={passwordStrength.text}>
                          {passwordStrength.label}
                        </span>
                      </div>
                      <div className="h-1 w-full border rounded-full flex gap-0.5 p-[1px] overflow-hidden bg-surface-2 border-edge">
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

                <div className="space-y-2">
                  <label
                    className={`text-[12px] font-extrabold tracking-widest transition-colors ${
                      activeFocus.confirmPassword
                        ? "text-brand"
                        : "text-fg-muted"
                    }`}
                  >
                    CONFIRMAR SENHA
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[20px] pointer-events-none text-fg-muted">
                      verified_user
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onFocus={() => handleFocus("confirmPassword")}
                      onBlur={() => handleBlur("confirmPassword")}
                      placeholder="••••••••"
                      className="w-full border rounded-lg py-3 pl-10 pr-10 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 transition-colors flex items-center justify-center cursor-pointer text-fg-muted hover:text-brand"
                      aria-label={
                        showConfirmPassword
                          ? "Ocultar confirmação de senha"
                          : "Mostrar confirmação de senha"
                      }
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showConfirmPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Termos */}
              <label className="flex items-start sm:items-center gap-3 cursor-pointer group pt-2">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-5 h-5 mt-0.5 sm:mt-0 rounded cursor-pointer bg-surface-2 border-edge text-brand focus:ring-brand/20 shrink-0"
                  required
                />
                <span className="text-xs sm:text-sm transition-colors text-fg-muted group-hover:text-fg-primary leading-tight">
                  Concordo com os{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/terms")}
                    className="font-bold underline cursor-pointer text-brand hover:opacity-80"
                  >
                    Termos de Protocolo
                  </button>{" "}
                  e Política de Privacidade.
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full font-extrabold py-3.5 sm:py-4 mt-4 tracking-widest text-base sm:text-lg transition-all disabled:opacity-50 cursor-pointer uppercase rounded-xl shadow-lg bg-brand hover:opacity-90 text-white shadow-black/20"
              >
                {isSubmitting ? "CRIANDO CONTA..." : "CRIAR CONTA"}
              </button>
            </form>

            <div className="text-center mt-6">
              <p className="text-xs sm:text-sm text-fg-muted">
                JÁ É UM MEMBRO?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="font-bold ml-1 cursor-pointer underline text-brand hover:opacity-80"
                >
                  ENTRAR
                </button>
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
