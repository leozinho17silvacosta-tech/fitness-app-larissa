import React, { useState } from "react";
import { RegisterCardHeader } from "./Register&LoginHeader";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

interface LoginPageProps {
  onSwitchToRegister?: () => void;
  onSuccessLogin?: () => void;
  logoSrc?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSwitchToRegister,
  onSuccessLogin,
  logoSrc,
}) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeFocus, setActiveFocus] = useState({
    email: false,
    password: false,
  });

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
    <div className="min-h-screen flex flex-col items-center justify-center p-3 sm:p-6 md:p-8 relative overflow-x-hidden transition-colors duration-300 bg-app text-fg-primary">
      <RegisterCardHeader
        siteName="Larissa Vitória: Saúde & Performance"
        logoSrc={logoSrc}
      />

      <main className="w-full max-w-md flex items-center justify-center mt-12 sm:mt-16 relative z-10">
        <div className="w-full border p-6 sm:p-8 md:p-10 shadow-2xl relative z-20 rounded-2xl bg-surface border-edge text-fg-primary">
          <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-brand via-emerald-600 to-transparent"></div>

          <div className="mb-6 sm:mb-8">
            <div className="text-[11px] sm:text-[12px] font-extrabold tracking-widest mb-1 sm:mb-2 uppercase text-brand">
              BEM-VINDO DE VOLTA
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase">
              ACESSE SUA CONTA
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <div className="space-y-1.5 sm:space-y-2">
              <label
                className={`text-[11px] sm:text-[12px] font-extrabold tracking-widest transition-colors ${
                  activeFocus.email ? "text-brand" : "text-fg-muted"
                }`}
              >
                ENDEREÇO DE E-MAIL
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-[18px] sm:text-[20px] pointer-events-none text-fg-muted">
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => handleFocus("email")}
                  onBlur={() => handleBlur("email")}
                  placeholder="nome@dominio.com"
                  className="w-full border rounded-lg py-2.5 sm:py-3 pl-10 pr-4 text-xs sm:text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <label
                className={`text-[11px] sm:text-[12px] font-extrabold tracking-widest transition-colors ${
                  activeFocus.password ? "text-brand" : "text-fg-muted"
                }`}
              >
                SENHA
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-[18px] sm:text-[20px] pointer-events-none text-fg-muted">
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => handleFocus("password")}
                  onBlur={() => handleBlur("password")}
                  placeholder="••••••••"
                  className="w-full border rounded-lg py-2.5 sm:py-3 pl-10 pr-10 text-xs sm:text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 transition-colors flex items-center justify-center cursor-pointer text-fg-muted hover:text-brand"
                >
                  <span className="material-symbols-outlined text-[18px] sm:text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer bg-surface-2 border-edge text-brand focus:ring-brand/20"
                />
                <span className="text-fg-muted group-hover:text-fg-primary transition-colors">
                  Lembrar de mim
                </span>
              </label>
              <button
                type="button"
                className="font-bold text-brand hover:opacity-80 transition-opacity cursor-pointer"
              >
                Esqueceu a senha?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full font-extrabold py-3.5 sm:py-4 mt-2 tracking-widest text-base sm:text-lg transition-all disabled:opacity-50 cursor-pointer uppercase rounded-xl shadow-lg bg-brand hover:opacity-90 text-white shadow-black/20"
            >
              {isSubmitting ? "ENTRANDO..." : "ENTRAR"}
            </button>
          </form>

          <div className="text-center mt-5 sm:mt-6">
            <p className="text-xs sm:text-sm text-fg-muted">
              NÃO TEM UMA CONTA?{" "}
              <button
                type="button"
                onClick={() => {
                  if (onSwitchToRegister) {
                    onSwitchToRegister();
                  } else {
                    navigate("/register");
                  }
                }}
                className="font-bold ml-1 cursor-pointer underline text-brand hover:opacity-80"
              >
                CRIAR CONTA
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
