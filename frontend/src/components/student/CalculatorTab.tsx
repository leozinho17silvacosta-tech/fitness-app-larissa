import React, { useState } from "react";

export default function CalculatorTab() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [activityLevel, setActivityLevel] = useState<number>(1.55);
  const [goal, setGoal] = useState<number>(0); // 0: Manter, -500: Emagrecer, 500: Hipertrofia
  const [caloriesResult, setCaloriesResult] = useState<{
    tmb: number;
    tdee: number;
    finalCalories: number;
  } | null>(null);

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
      finalCalories: Math.round(finalCalories > 1200 ? finalCalories : 1200), // Segurança calórica mínima básica
    });
  };

  return (
    <div className="bg-surface p-4 sm:p-6 md:p-8 rounded-2xl md:rounded-3xl border border-edge shadow-sm space-y-6 max-w-2xl mx-auto w-full overflow-hidden">
      <div>
        <h3 className="text-lg sm:text-xl font-black text-fg-primary tracking-tight">
          Calculadora de Gasto Calórico & Macros
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm mt-1">
          Descubra sua Taxa Metabólica Basal (TMB), Gasto Energético Diário
          Total e o ajuste ideal para o seu objetivo.
        </p>
      </div>

      <form onSubmit={calculateCalories} className="space-y-4">
        {/* Gênero */}
        <div>
          <label className="block text-xs font-semibold text-fg-muted uppercase mb-1.5 tracking-wider">
            Sexo Biológico
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setGender("male")}
              className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                gender === "male"
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface-2 border-edge text-fg-muted hover:text-fg-primary"
              }`}
            >
              Masculino
            </button>
            <button
              type="button"
              onClick={() => setGender("female")}
              className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                gender === "female"
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface-2 border-edge text-fg-muted hover:text-fg-primary"
              }`}
            >
              Feminino
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-fg-muted uppercase mb-1 tracking-wider">
              Peso (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Ex: 75"
              className="w-full bg-surface-2 border border-edge text-fg-primary rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-fg-muted uppercase mb-1 tracking-wider">
              Altura (cm)
            </label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="Ex: 175"
              className="w-full bg-surface-2 border border-edge text-fg-primary rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-fg-muted uppercase mb-1 tracking-wider">
              Idade (anos)
            </label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Ex: 22"
              className="w-full bg-surface-2 border border-edge text-fg-primary rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand transition-colors"
              required
            />
          </div>
        </div>

        {/* Nível de Atividade */}
        <div>
          <label className="block text-xs font-semibold text-fg-muted uppercase mb-1.5 tracking-wider">
            Nível de Atividade Física
          </label>
          <select
            value={activityLevel}
            onChange={(e) => setActivityLevel(Number(e.target.value))}
            className="w-full bg-surface-2 border border-edge text-fg-primary rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-brand transition-colors cursor-pointer truncate"
          >
            <option value={1.2}>Sedentário (pouco ou nenhum exercício)</option>
            <option value={1.375}>
              Levemente ativo (exercício leve 1-3 dias/semana)
            </option>
            <option value={1.55}>
              Moderadamente ativo (exercício moderado 3-5 dias/semana)
            </option>
            <option value={1.725}>
              Muito ativo (exercício pesado 6-7 dias/semana)
            </option>
            <option value={1.9}>
              Extremamente ativo (exercício muito pesado + trabalho físico)
            </option>
          </select>
        </div>

        {/* Objetivo */}
        <div>
          <label className="block text-xs font-semibold text-fg-muted uppercase mb-1.5 tracking-wider">
            Objetivo
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setGoal(-500)}
              className={`py-2.5 sm:py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center ${
                goal === -500
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface-2 border-edge text-fg-muted hover:text-fg-primary"
              }`}
            >
              Emagrecer (-500 kcal)
            </button>
            <button
              type="button"
              onClick={() => setGoal(0)}
              className={`py-2.5 sm:py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center ${
                goal === 0
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface-2 border-edge text-fg-muted hover:text-fg-primary"
              }`}
            >
              Manter Peso
            </button>
            <button
              type="button"
              onClick={() => setGoal(500)}
              className={`py-2.5 sm:py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-center ${
                goal === 500
                  ? "bg-brand text-white border-brand shadow-sm"
                  : "bg-surface-2 border-edge text-fg-muted hover:text-fg-primary"
              }`}
            >
              Hipertrofia (+500 kcal)
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-brand hover:opacity-90 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer shadow-sm mt-2 text-sm sm:text-base"
        >
          Calcular Gasto Diário & Metas
        </button>
      </form>

      {caloriesResult !== null && (
        <div className="space-y-4 pt-4 border-t border-edge animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-surface-2 border border-edge rounded-xl text-center">
              <p className="text-[11px] text-fg-muted font-semibold uppercase tracking-wider">
                Metabolismo Basal (TMB)
              </p>
              <h4 className="text-lg font-bold text-fg-primary mt-1">
                {caloriesResult.tmb} kcal
              </h4>
            </div>
            <div className="p-4 bg-surface-2 border border-edge rounded-xl text-center">
              <p className="text-[11px] text-fg-muted font-semibold uppercase tracking-wider">
                Gasto Total (TDEE)
              </p>
              <h4 className="text-lg font-bold text-fg-primary mt-1">
                {caloriesResult.tdee} kcal
              </h4>
            </div>
          </div>

          <div className="p-5 bg-brand/10 border border-brand/30 rounded-2xl text-center shadow-sm">
            <p className="text-xs text-brand font-bold uppercase tracking-wider">
              Calorias Recomendadas para o Objetivo
            </p>
            <h4 className="text-2xl sm:text-3xl font-black text-fg-primary mt-1">
              {caloriesResult.finalCalories} kcal / dia
            </h4>
          </div>
        </div>
      )}
    </div>
  );
}
