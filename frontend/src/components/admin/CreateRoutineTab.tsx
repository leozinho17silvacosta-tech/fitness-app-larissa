import React, { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import {
  Dumbbell,
  Users,
  CheckCircle2,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";

interface CreateRoutineTabProps {
  students: any[];
  token: string | null;
}

export default function CreateRoutineTab({ students }: CreateRoutineTabProps) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [routineTitle, setRoutineTitle] = useState("");
  const [routineDescription, setRoutineDescription] = useState("");

  const [isStudentMenuOpen, setIsStudentMenuOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const studentDropdownRef = useRef<HTMLDivElement>(null);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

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
    const handleClickOutside = (event: MouseEvent) => {
      if (
        studentDropdownRef.current &&
        !studentDropdownRef.current.contains(event.target as Node)
      ) {
        setIsStudentMenuOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsStudentMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent) {
      toast.error("Selecione um aluno.");
      return;
    }

    const loadingToast = toast.loading("Criando e enviando rotina...");

    try {
      await api.post("/api/routines", {
        studentId: selectedStudent,
        title: routineTitle,
        description: routineDescription,
      });

      toast.dismiss(loadingToast);
      toast.success("Rotina semanal criada com sucesso!");

      setRoutineTitle("");
      setRoutineDescription("");
      setSelectedStudent("");
      setStudentSearch("");
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Erro ao criar rotina. Tente novamente.");
    }
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const menuSurfaceStyle = {
    background: isDarkMode
      ? "linear-gradient(165deg, #16231a 0%, #0d1510 55%, #070a08 100%)"
      : "linear-gradient(165deg, #f3fcf7 0%, #ffffff 100%)",
  };

  const labelClass = `block font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] ${
    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
  }`;

  const inputClass = `w-full border rounded-xl py-3 px-3.5 text-xs sm:text-sm transition-all duration-200 focus:outline-none backdrop-blur-sm ${
    isDarkMode
      ? "bg-black/50 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400"
      : "bg-white/90 text-[#0a1912] placeholder-[#5a7367] border-emerald-300/90 focus:border-emerald-600"
  }`;

  const selectedStudentObj = students.find(
    (s) => String(s.id) === String(selectedStudent),
  );

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 w-full px-0.5 sm:px-0">
      {/* Cabeçalho */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`p-2.5 sm:p-3 rounded-2xl border shrink-0 ${
                isDarkMode
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
              }`}
            >
              <Dumbbell size={22} />
            </div>

            <div className="min-w-0">
              <span
                className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.16em] block ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                Planejamento Semanal
              </span>
              <h3
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Criar Rotina para o{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Aluno
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Defina as diretrizes de rotina e frequência semanal para o aluno
                selecionado.
              </p>
            </div>
          </div>

          <span
            className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border self-start sm:self-center shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            Hábitos
          </span>
        </div>
      </div>

      {/* Formulário */}
      <form
        onSubmit={handleCreateRoutine}
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-6 transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
            : "border-emerald-300/85 shadow-[0_12px_32px_rgba(16,185,129,0.12)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

        <div
          className={`flex items-center gap-3 pb-4 border-b ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <div
            className={`p-2.5 rounded-xl border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-700"
            }`}
          >
            <Dumbbell size={20} />
          </div>
          <div className="min-w-0">
            <h4
              className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] truncate ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              Nova Rotina de Hábitos
            </h4>
            <p
              className={`text-xs truncate mt-0.5 ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Estabeleça metas de constância para o aluno.
            </p>
          </div>
        </div>

        {/* Seletor de Aluno Customizado */}
        <div className="space-y-2 relative" ref={studentDropdownRef}>
          <label className={labelClass}>Selecione o Aluno</label>

          <button
            type="button"
            onClick={() => setIsStudentMenuOpen((prev) => !prev)}
            className={`w-full border rounded-xl py-3 px-3.5 text-xs sm:text-sm transition-all duration-200 flex items-center justify-between gap-2 cursor-pointer text-left ${
              isStudentMenuOpen
                ? isDarkMode
                  ? "bg-black/65 border-emerald-400 ring-2 ring-emerald-400/20 text-white"
                  : "bg-white border-emerald-600 ring-2 ring-emerald-500/20 text-[#0a1912]"
                : isDarkMode
                  ? "bg-black/50 border-emerald-900/80 hover:border-emerald-500/60 text-white"
                  : "bg-white/90 border-emerald-300/90 hover:border-emerald-500 text-[#0a1912]"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Users
                size={16}
                className={`shrink-0 ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              />
              {selectedStudentObj ? (
                <div className="truncate">
                  <span className="font-semibold">
                    {selectedStudentObj.name}
                  </span>
                  <span
                    className={`text-xs font-mono ml-1.5 ${
                      isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                    }`}
                  >
                    ({selectedStudentObj.email})
                  </span>
                </div>
              ) : (
                <span
                  className={isDarkMode ? "text-zinc-400" : "text-[#5a7367]"}
                >
                  Escolha um aluno cadastrado...
                </span>
              )}
            </div>

            <ChevronDown
              size={16}
              className={`shrink-0 transition-transform duration-200 ${
                isStudentMenuOpen ? "rotate-180" : ""
              } ${isDarkMode ? "text-emerald-300" : "text-emerald-700"}`}
            />
          </button>

          {isStudentMenuOpen && (
            <div
              style={menuSurfaceStyle}
              className={`absolute left-0 right-0 mt-1.5 rounded-2xl border shadow-2xl z-40 overflow-hidden backdrop-blur-xl ${
                isDarkMode
                  ? "border-emerald-500/45 shadow-[0_18px_42px_rgba(0,0,0,0.75)]"
                  : "border-emerald-300 shadow-[0_16px_36px_rgba(16,185,129,0.2)]"
              }`}
            >
              <div
                className={`p-2.5 border-b ${
                  isDarkMode
                    ? "border-emerald-900/70 bg-black/35"
                    : "border-emerald-100 bg-emerald-50/50"
                }`}
              >
                <div className="relative">
                  <Search
                    size={14}
                    className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                      isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                    }`}
                  />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Buscar aluno por nome ou e-mail..."
                    className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs focus:outline-none ${
                      isDarkMode
                        ? "bg-black/55 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
                        : "bg-white border-emerald-200 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
                    }`}
                  />
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                {filteredStudents.length === 0 ? (
                  <p
                    className={`text-xs font-mono text-center py-4 ${
                      isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                    }`}
                  >
                    Nenhum aluno encontrado.
                  </p>
                ) : (
                  filteredStudents.map((student) => {
                    const isSelected =
                      String(student.id) === String(selectedStudent);
                    return (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudent(String(student.id));
                          setIsStudentMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-gradient-to-r from-emerald-600/90 to-teal-600/90 text-white"
                            : isDarkMode
                              ? "text-zinc-200 hover:bg-emerald-950/65 hover:text-white"
                              : "text-[#0a1912] hover:bg-emerald-50"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-bold truncate">
                            {student.name}
                          </p>
                          <p
                            className={`text-[11px] font-mono truncate ${
                              isSelected
                                ? "text-emerald-100"
                                : isDarkMode
                                  ? "text-zinc-400"
                                  : "text-[#3a5246]"
                            }`}
                          >
                            {student.email}
                          </p>
                        </div>
                        {isSelected && <Check size={15} className="shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Título da Rotina */}
        <div className="space-y-2">
          <label className={labelClass}>Título da Rotina</label>
          <input
            type="text"
            value={routineTitle}
            onChange={(e) => setRoutineTitle(e.target.value)}
            placeholder="Ex: Rotina de Descanso e Hidratação Semanal"
            className={inputClass}
            required
          />
        </div>

        {/* Descrição Detalhada */}
        <div className="space-y-2">
          <label className={labelClass}>Descrição / Metas da Rotina</label>
          <textarea
            value={routineDescription}
            onChange={(e) => setRoutineDescription(e.target.value)}
            placeholder="Ex: Beber pelo menos 3 litros de água por dia e dormir 8 horas nas noites de treino."
            rows={4}
            className={`${inputClass} resize-none`}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-['Orbitron',sans-serif] font-extrabold py-4 rounded-2xl transition-all shadow-[0_0_24px_rgba(16,185,129,0.28)] cursor-pointer tracking-wider uppercase text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
        >
          <CheckCircle2 size={18} />
          <span>Salvar e Enviar Rotina</span>
        </button>
      </form>
    </div>
  );
}
