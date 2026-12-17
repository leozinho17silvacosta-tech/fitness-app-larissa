import React, { useState, useEffect, useRef } from "react";
import {
  Calculator as CalculatorIcon,
  Flame,
  Activity,
  Target,
  UserCheck,
  Sparkles,
  Minus,
  Plus,
  ChevronDown,
  Check,
} from "lucide-react";

interface NumberStepperProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder: string;
  step?: number;
  min: number;
  max: number;
  isDarkMode: boolean;
  required?: boolean;
}

interface ActivityOption {
  value: number;
  label: string;
}

const ACTIVITY_OPTIONS: ActivityOption[] = [
  {
    value: 1.2,
    label: "Sedentário (pouco ou nenhum exercício)",
  },
  {
    value: 1.375,
    label: "Levemente ativo (exercício leve 1-3 dias/semana)",
  },
  {
    value: 1.55,
    label: "Moderadamente ativo (exercício moderado 3-5 dias/semana)",
  },
  {
    value: 1.725,
    label: "Muito ativo (exercício pesado 6-7 dias/semana)",
  },
  {
    value: 1.9,
    label: "Extremamente ativo (exercício muito pesado + trabalho físico)",
  },
];

function NumberStepper({
  value,
  onChange,
  placeholder,
  step = 1,
  min,
  max,
  isDarkMode,
  required = false,
}: NumberStepperProps) {
  const handleStep = (direction: -1 | 1) => {
    const parsed = parseFloat(value);
    const base = Number.isNaN(parsed) ? min : parsed;
    const rawNext = base + direction * step;
    const clamped = Math.min(max, Math.max(min, rawNext));
    const formatted =
      step < 1
        ? String(Number(clamped.toFixed(1)))
        : String(Math.round(clamped));
    onChange(formatted);
  };

  const stepperBtnClass = `h-8 w-8 rounded-lg border flex items-center justify-center transition-all duration-150 cursor-pointer shrink-0 active:scale-90 ${
    isDarkMode
      ? "bg-emerald-950/70 border-emerald-800/70 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400/60 hover:text-white"
      : "bg-emerald-50 border-emerald-300/90 text-emerald-800 hover:bg-emerald-100 hover:border-emerald-500 hover:text-emerald-950"
  }`;

  return (
    <div
      className={`group flex items-center justify-between gap-1.5 w-full rounded-xl border px-2 py-1.5 transition-all ${
        isDarkMode
          ? "bg-black/45 border-emerald-900/80 focus-within:border-emerald-400 focus-within:shadow-[0_0_16px_rgba(16,185,129,0.18)]"
          : "bg-white/90 border-emerald-300/90 focus-within:border-emerald-600 focus-within:shadow-[0_0_14px_rgba(16,185,129,0.14)]"
      }`}
    >
      <button
        type="button"
        onClick={() => handleStep(-1)}
        aria-label="Diminuir valor"
        className={stepperBtnClass}
      >
        <Minus size={13} />
      </button>

      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className={`w-full min-w-0 bg-transparent text-center font-mono text-xs sm:text-sm font-bold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
          isDarkMode
            ? "text-white placeholder-zinc-500"
            : "text-[#0a1912] placeholder-[#5a7367]"
        }`}
      />

      <button
        type="button"
        onClick={() => handleStep(1)}
        aria-label="Aumentar valor"
        className={stepperBtnClass}
      >
        <Plus size={13} />
      </button>
    </div>
  );
}

export default function CalculatorTab() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [activityLevel, setActivityLevel] = useState<number>(1.55);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [goal, setGoal] = useState<number>(0); // 0: Manter, -500: Emagrecer, 500: Hipertrofia
  const [caloriesResult, setCaloriesResult] = useState<{
    tmb: number;
    tdee: number;
    finalCalories: number;
  } | null>(null);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const activityDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsDarkMode(root.classList.contains("dark"));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isActivityOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        activityDropdownRef.current &&
        !activityDropdownRef.current.contains(event.target as Node)
      ) {
        setIsActivityOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsActivityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActivityOpen]);

  const calculateCalories = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight || !height || !age) return;

    const w = Number(weight);
    const h = Number(height);
    const a = Number(age);

    // Fórmula de Mifflin-St Jeor
    // Homens: (10 × peso) + (6.25 × altura) - (5 × idade) + 5
    // Mulheres: (10 × peso) + (6.25 × altura) - (5 × idade) - 161
    const genderConstant = gender === "male" ? 5 : -161;
    const tmb = 10 * w + 6.25 * h - 5 * a + genderConstant;

    const tdee = tmb * activityLevel;
    const finalCalories = tdee + goal;

    setCaloriesResult({
      tmb: Math.round(tmb),
      tdee: Math.round(tdee),
      finalCalories: Math.round(finalCalories > 1200 ? finalCalories : 1200),
    });
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const labelClassName = `block font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] mb-1.5 ${
    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
  }`;

  const goalLabelMap: Record<number, string> = {
    [-500]: "Déficit Calórico (-500 kcal)",
    [0]: "Manutenção de Peso",
    [500]: "Superávit para Hipertrofia (+500 kcal)",
  };

  const selectedActivity =
    ACTIVITY_OPTIONS.find((opt) => opt.value === activityLevel) ||
    ACTIVITY_OPTIONS[2];

  return (
    <div className="space-y-5 sm:space-y-6 max-w-2xl mx-auto w-full px-0.5 sm:px-0">
      {/* Header Card */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        <div className="relative z-10 flex items-center gap-3 sm:gap-3.5">
          <div
            className={`p-2.5 sm:p-3 rounded-2xl border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <CalculatorIcon size={20} className="sm:w-[22px] sm:h-[22px]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={`font-['Orbitron',sans-serif] text-sm sm:text-xl font-extrabold uppercase tracking-[0.04em] leading-snug ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              Calculadora de{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                Gasto Calórico
              </span>
            </h3>
            <p
              className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
              }`}
            >
              Descubra sua Taxa Metabólica Basal (TMB), Gasto Energético Diário
              Total (TDEE) e a meta calórica ideal para o seu objetivo.
            </p>
          </div>
        </div>
      </div>

      {/* Formulário Card */}
      <form
        onSubmit={calculateCalories}
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-5 transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_14px_36px_rgba(0,0,0,0.42)]"
            : "border-emerald-300/85 shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-12 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

        {/* Sexo Biológico */}
        <div>
          <label className={labelClassName}>
            <span className="inline-flex items-center gap-1.5">
              <UserCheck size={13} />
              <span>Sexo Biológico</span>
            </span>
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setGender("male")}
              className={`py-2.5 px-3 sm:px-4 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                gender === "male"
                  ? isDarkMode
                    ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                    : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-600 shadow-[0_8px_20px_rgba(5,150,105,0.24)]"
                  : isDarkMode
                    ? "bg-black/40 border-emerald-900/75 text-zinc-300 hover:border-emerald-500/50 hover:text-white"
                    : "bg-white/80 border-emerald-200/90 text-[#24382f] hover:border-emerald-500 hover:text-[#0a1912]"
              }`}
            >
              Masculino
            </button>
            <button
              type="button"
              onClick={() => setGender("female")}
              className={`py-2.5 px-3 sm:px-4 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                gender === "female"
                  ? isDarkMode
                    ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                    : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-600 shadow-[0_8px_20px_rgba(5,150,105,0.24)]"
                  : isDarkMode
                    ? "bg-black/40 border-emerald-900/75 text-zinc-300 hover:border-emerald-500/50 hover:text-white"
                    : "bg-white/80 border-emerald-200/90 text-[#24382f] hover:border-emerald-500 hover:text-[#0a1912]"
              }`}
            >
              Feminino
            </button>
          </div>
        </div>

        {/* Peso, Altura e Idade */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div>
            <label className={labelClassName}>Peso (kg)</label>
            <NumberStepper
              value={weight}
              onChange={setWeight}
              placeholder="Ex: 75"
              step={0.5}
              min={20}
              max={400}
              isDarkMode={isDarkMode}
              required
            />
          </div>
          <div>
            <label className={labelClassName}>Altura (cm)</label>
            <NumberStepper
              value={height}
              onChange={setHeight}
              placeholder="Ex: 175"
              step={1}
              min={80}
              max={260}
              isDarkMode={isDarkMode}
              required
            />
          </div>
          <div>
            <label className={labelClassName}>Idade (anos)</label>
            <NumberStepper
              value={age}
              onChange={setAge}
              placeholder="Ex: 22"
              step={1}
              min={10}
              max={120}
              isDarkMode={isDarkMode}
              required
            />
          </div>
        </div>

        {/* Nível de Atividade (Dropdown Customizado) */}
        <div ref={activityDropdownRef} className="relative">
          <label className={labelClassName}>
            <span className="inline-flex items-center gap-1.5">
              <Activity size={13} />
              <span>Nível de Atividade Física</span>
            </span>
          </label>

          <button
            type="button"
            onClick={() => setIsActivityOpen((prev) => !prev)}
            aria-expanded={isActivityOpen}
            className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 sm:px-4 py-2.5 text-left font-mono text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
              isActivityOpen
                ? isDarkMode
                  ? "bg-black/60 border-emerald-400 text-white shadow-[0_0_18px_rgba(16,185,129,0.22)]"
                  : "bg-white border-emerald-600 text-[#0a1912] shadow-[0_0_16px_rgba(16,185,129,0.18)]"
                : isDarkMode
                  ? "bg-black/45 border-emerald-900/80 text-white hover:border-emerald-500/60"
                  : "bg-white/90 border-emerald-300/90 text-[#0a1912] hover:border-emerald-500"
            }`}
          >
            <span className="truncate font-medium">
              {selectedActivity.label}
            </span>

            <ChevronDown
              size={16}
              className={`shrink-0 transition-transform duration-200 ${
                isActivityOpen
                  ? isDarkMode
                    ? "rotate-180 text-emerald-300"
                    : "rotate-180 text-emerald-700"
                  : isDarkMode
                    ? "text-zinc-400"
                    : "text-[#3a5246]"
              }`}
            />
          </button>

          <div
            className={`grid transition-all duration-200 ease-out ${
              isActivityOpen
                ? "grid-rows-[1fr] opacity-100 mt-2"
                : "grid-rows-[0fr] opacity-0 pointer-events-none mt-0"
            }`}
          >
            <div className="overflow-hidden">
              <div
                style={{
                  background: isDarkMode
                    ? "linear-gradient(155deg, #17241c 0%, #0d1410 60%, #070908 100%)"
                    : "linear-gradient(155deg, #ecfdf5 0%, #f7fcfa 100%)",
                }}
                className={`relative rounded-2xl border p-1.5 backdrop-blur-2xl shadow-2xl space-y-1 ${
                  isDarkMode
                    ? "border-emerald-500/40 shadow-[0_18px_40px_rgba(0,0,0,0.75)]"
                    : "border-emerald-400/80 shadow-[0_14px_32px_rgba(16,185,129,0.18)]"
                }`}
              >
                <div className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />

                {ACTIVITY_OPTIONS.map((option) => {
                  const isSelected = option.value === activityLevel;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setActivityLevel(option.value);
                        setIsActivityOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl font-mono text-xs transition-all duration-150 cursor-pointer text-left ${
                        isSelected
                          ? isDarkMode
                            ? "bg-gradient-to-r from-emerald-600/35 via-teal-600/25 to-emerald-700/20 text-emerald-200 border border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.16)]"
                            : "bg-emerald-600/15 text-emerald-950 border border-emerald-500/45 font-semibold"
                          : isDarkMode
                            ? "text-zinc-300 hover:bg-emerald-950/60 hover:text-white border border-transparent"
                            : "text-[#24382f] hover:bg-white/90 hover:text-[#0a1912] border border-transparent"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>

                      {isSelected && (
                        <Check
                          size={14}
                          className={`shrink-0 ${
                            isDarkMode ? "text-emerald-300" : "text-emerald-700"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Objetivo */}
        <div>
          <label className={labelClassName}>
            <span className="inline-flex items-center gap-1.5">
              <Target size={13} />
              <span>Objetivo</span>
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { value: -500, label: "Emagrecer (-500 kcal)" },
              { value: 0, label: "Manter Peso" },
              { value: 500, label: "Hipertrofia (+500 kcal)" },
            ].map((item) => {
              const isSelected = goal === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setGoal(item.value)}
                  className={`py-2.5 px-3 rounded-xl border font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer text-center active:scale-[0.98] ${
                    isSelected
                      ? isDarkMode
                        ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.25)]"
                        : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-600 shadow-[0_8px_18px_rgba(5,150,105,0.22)]"
                      : isDarkMode
                        ? "bg-black/40 border-emerald-900/75 text-zinc-300 hover:border-emerald-500/50 hover:text-white"
                        : "bg-white/80 border-emerald-200/90 text-[#24382f] hover:border-emerald-500 hover:text-[#0a1912]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className={`w-full py-3.5 px-4 rounded-xl font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white transition-all duration-200 cursor-pointer active:scale-[0.99] inline-flex items-center justify-center gap-2 ${
            isDarkMode
              ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_24px_rgba(16,185,129,0.3)] border border-emerald-400/40"
              : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-[0_10px_24px_rgba(5,150,105,0.25)]"
          }`}
        >
          <Sparkles size={16} />
          <span>Calcular Gasto Diário & Metas</span>
        </button>
      </form>

      {/* Resultados */}
      {caloriesResult !== null && (
        <div className="space-y-4 transition-all duration-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div
              style={panelShellStyle}
              className={`relative p-4 sm:p-5 rounded-2xl border backdrop-blur-xl text-center overflow-hidden ${
                isDarkMode
                  ? "border-emerald-900/75 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                  : "border-emerald-300/85 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
              }`}
            >
              <p
                className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.14em] ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                Metabolismo Basal (TMB)
              </p>
              <h4
                className={`font-mono text-xl sm:text-2xl font-extrabold mt-1.5 ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {caloriesResult.tmb} kcal
              </h4>
            </div>

            <div
              style={panelShellStyle}
              className={`relative p-4 sm:p-5 rounded-2xl border backdrop-blur-xl text-center overflow-hidden ${
                isDarkMode
                  ? "border-emerald-900/75 shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                  : "border-emerald-300/85 shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
              }`}
            >
              <p
                className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.14em] ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                Gasto Total (TDEE)
              </p>
              <h4
                className={`font-mono text-xl sm:text-2xl font-extrabold mt-1.5 ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {caloriesResult.tdee} kcal
              </h4>
            </div>
          </div>

          <div
            style={panelShellStyle}
            className={`relative p-5 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl text-center overflow-hidden ${
              isDarkMode
                ? "border-emerald-400/50 shadow-[0_16px_42px_rgba(16,185,129,0.18)]"
                : "border-emerald-500/80 shadow-[0_14px_34px_rgba(16,185,129,0.16)]"
            }`}
          >
            <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

            <div className="inline-flex items-center gap-1.5 font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em]">
              <Flame
                size={15}
                className={isDarkMode ? "text-emerald-300" : "text-emerald-700"}
              />
              <span
                className={isDarkMode ? "text-emerald-300" : "text-emerald-800"}
              >
                Calorias Recomendadas para o Objetivo
              </span>
            </div>

            <h4
              className={`font-mono text-2xl sm:text-4xl font-extrabold mt-2 ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              {caloriesResult.finalCalories}{" "}
              <span
                className={`text-sm sm:text-base font-semibold ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                kcal / dia
              </span>
            </h4>

            <p
              className={`text-[11px] sm:text-xs font-mono mt-1.5 ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              {goalLabelMap[goal]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
