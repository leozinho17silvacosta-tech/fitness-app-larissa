import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import api from "../../services/api";
import toast from "react-hot-toast";
import {
  Dumbbell,
  Users,
  PlusCircle,
  CheckCircle2,
  Trash2,
  Calendar,
  Image as ImageIcon,
  Edit3,
  AlertTriangle,
  X,
  ChevronDown,
  Upload,
  Check,
  Search,
  Loader2,
} from "lucide-react";

interface Student {
  id: string | number;
  name: string;
  email: string;
}

interface Exercise {
  name: string;
  sets: string;
  reps: string;
  gifUrl: string;
  initialPosition: string;
  execution: string;
  returnMovement: string;
}

interface CreateWorkoutTabProps {
  students: Student[];
  token: string | null;
}

const WEEK_DAYS = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

const MODAL_ANIMATION_MS = 200;

export default function CreateWorkoutTab({
  students,
  token,
}: CreateWorkoutTabProps) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedDay, setSelectedDay] = useState("Segunda-feira");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [isStudentMenuOpen, setIsStudentMenuOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [isDayMenuOpen, setIsDayMenuOpen] = useState(false);

  const studentDropdownRef = useRef<HTMLDivElement>(null);
  const dayDropdownRef = useRef<HTMLDivElement>(null);

  const [exerciseName, setExerciseName] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [initialPosition, setInitialPosition] = useState("");
  const [execution, setExecution] = useState("");
  const [returnMovement, setReturnMovement] = useState("");
  const [isUploadingGif, setIsUploadingGif] = useState(false);

  const [exercises, setExercises] = useState<Exercise[]>([]);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [exerciseToDeleteIndex, setExerciseToDeleteIndex] = useState<
    number | null
  >(null);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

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
      const target = event.target as Node;
      if (
        studentDropdownRef.current &&
        !studentDropdownRef.current.contains(target)
      ) {
        setIsStudentMenuOpen(false);
      }
      if (dayDropdownRef.current && !dayDropdownRef.current.contains(target)) {
        setIsDayMenuOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsStudentMenuOpen(false);
        setIsDayMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeDeleteModal = () => {
    setIsDeleteModalVisible(false);
    setTimeout(() => {
      setExerciseToDeleteIndex(null);
    }, MODAL_ANIMATION_MS);
  };

  useEffect(() => {
    if (exerciseToDeleteIndex === null) return;

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsDeleteModalVisible(true);
      });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDeleteModal();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [exerciseToDeleteIndex]);

  const resetExerciseForm = () => {
    setExerciseName("");
    setSets("");
    setReps("");
    setGifUrl("");
    setInitialPosition("");
    setExecution("");
    setReturnMovement("");
  };

  const handleGifFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("media", file);

    const authToken =
      token ||
      localStorage.getItem("token") ||
      localStorage.getItem("@FitnessApp:token");

    setIsUploadingGif(true);
    const uploadToast = toast.loading("Enviando GIF/mídia...");

    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data?.url) {
        setGifUrl(response.data.url);
        toast.dismiss(uploadToast);
        toast.success("GIF/mídia enviado com sucesso!");
      } else {
        throw new Error("URL não retornada pelo servidor");
      }
    } catch (err) {
      console.error("Erro ao enviar GIF:", err);
      toast.dismiss(uploadToast);
      toast.error(
        "Não foi possível enviar o arquivo. Cole o link direto se preferir.",
      );
    } finally {
      setIsUploadingGif(false);
      e.target.value = "";
    }
  };

  const handleAddOrUpdateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseName.trim()) {
      toast.error("Informe o nome do exercício.");
      return;
    }

    const exerciseData: Exercise = {
      name: exerciseName.trim(),
      sets: sets.trim(),
      reps: reps.trim(),
      gifUrl: gifUrl.trim(),
      initialPosition: initialPosition.trim(),
      execution: execution.trim(),
      returnMovement: returnMovement.trim(),
    };

    if (editingIndex !== null) {
      const updatedExercises = [...exercises];
      updatedExercises[editingIndex] = exerciseData;
      setExercises(updatedExercises);
      setEditingIndex(null);
      toast.success("Exercício atualizado com sucesso!");
    } else {
      setExercises([...exercises, exerciseData]);
      toast.success("Exercício adicionado à lista!");
    }

    resetExerciseForm();
  };

  const handleEditExercise = (index: number) => {
    const ex = exercises[index];
    setExerciseName(ex.name);
    setSets(ex.sets);
    setReps(ex.reps);
    setGifUrl(ex.gifUrl);
    setInitialPosition(ex.initialPosition);
    setExecution(ex.execution);
    setReturnMovement(ex.returnMovement);
    setEditingIndex(index);

    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    resetExerciseForm();
    toast("Edição cancelada.", { icon: "ℹ️" });
  };

  const openDeleteModal = (index: number) => {
    setExerciseToDeleteIndex(index);
  };

  const confirmDeleteExercise = () => {
    if (exerciseToDeleteIndex === null) return;

    const targetIndex = exerciseToDeleteIndex;

    if (editingIndex === targetIndex) {
      handleCancelEdit();
    } else if (editingIndex !== null && editingIndex > targetIndex) {
      setEditingIndex(editingIndex - 1);
    }

    setExercises((prev) => prev.filter((_, i) => i !== targetIndex));
    toast.success("Exercício removido.");
    closeDeleteModal();
  };

  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent) {
      toast.error("Selecione um aluno.");
      return;
    }

    if (exercises.length === 0) {
      toast.error("Adicione pelo menos um exercício ao treino.");
      return;
    }

    const loadingToast = toast.loading("Criando e enviando treino...");

    try {
      await api.post("/api/workouts", {
        student_id: selectedStudent,
        day: selectedDay,
        title,
        description,
        exercises,
      });

      toast.dismiss(loadingToast);
      toast.success("Treino criado e enviado com sucesso!");

      setTitle("");
      setDescription("");
      setSelectedStudent("");
      setStudentSearch("");
      setSelectedDay("Segunda-feira");
      setExercises([]);
      setEditingIndex(null);
      resetExerciseForm();
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Erro ao criar treino. Tente novamente.");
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

  const exerciseToDelete =
    exerciseToDeleteIndex !== null ? exercises[exerciseToDeleteIndex] : null;

  const deleteModal =
    exerciseToDeleteIndex !== null && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={closeDeleteModal}
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-opacity duration-200 ${
              isDeleteModalVisible
                ? "bg-black/70 backdrop-blur-md opacity-100"
                : "bg-black/0 opacity-0 pointer-events-none"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background:
                  "linear-gradient(155deg, #241618 0%, #141011 52%, #080908 100%)",
              }}
              className={`relative w-full max-w-sm sm:max-w-md rounded-3xl border border-rose-500/40 p-5 sm:p-6 overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.75)] transition-all duration-200 ${
                isDeleteModalVisible
                  ? "scale-100 translate-y-0 opacity-100"
                  : "scale-95 translate-y-2 opacity-0"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

              <button
                type="button"
                onClick={closeDeleteModal}
                aria-label="Fechar modal"
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-black/50 border border-rose-900/60 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-400 shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400 block">
                    Remover Exercício
                  </span>
                  <h4 className="font-['Orbitron',sans-serif] text-sm sm:text-base font-extrabold uppercase tracking-[0.04em] text-white mt-0.5">
                    Excluir da Lista?
                  </h4>
                </div>
              </div>

              {exerciseToDelete && (
                <div className="mt-3.5 p-3 rounded-2xl bg-black/50 border border-rose-950/80">
                  <p className="font-['Orbitron',sans-serif] text-xs font-bold uppercase text-white truncate">
                    {exerciseToDelete.name}
                  </p>
                </div>
              )}

              <p className="text-xs sm:text-sm text-zinc-300 mt-3 leading-relaxed">
                Isso removerá este exercício da composição atual deste treino.
              </p>

              <div className="mt-5 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  className="px-4 py-2.5 rounded-xl bg-black/55 border border-zinc-700 text-zinc-200 hover:text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteExercise}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Sim, remover</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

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
              <h3
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Criador de{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Planilhas de Treino
                </span>
              </h3>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Selecione o aluno, o dia da semana e estruture os exercícios com
                GIFs e instruções detalhadas.
              </p>
            </div>
          </div>

          <span
            className={`font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border self-start sm:self-center shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            {exercises.length}{" "}
            {exercises.length === 1 ? "exercício" : "exercícios"}
          </span>
        </div>
      </div>

      {/* Formulário Principal */}
      <form
        onSubmit={handleCreateWorkout}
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
              Novo Bloco de Treinamento
            </h4>
            <p
              className={`text-xs truncate mt-0.5 ${
                isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
              }`}
            >
              Preencha os campos abaixo para atribuir à conta do aluno.
            </p>
          </div>
        </div>

        {/* Dropdowns Estilizados: Aluno e Dia da Semana */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Seletor de Aluno Customizado */}
          <div className="space-y-2 relative" ref={studentDropdownRef}>
            <label className={labelClass}>Selecione o Aluno</label>

            <button
              type="button"
              onClick={() => {
                setIsStudentMenuOpen((prev) => !prev);
                setIsDayMenuOpen(false);
              }}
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
                          {isSelected && (
                            <Check size={15} className="shrink-0" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Seletor de Dia da Semana Customizado */}
          <div className="space-y-2 relative" ref={dayDropdownRef}>
            <label className={labelClass}>Dia da Semana</label>

            <button
              type="button"
              onClick={() => {
                setIsDayMenuOpen((prev) => !prev);
                setIsStudentMenuOpen(false);
              }}
              className={`w-full border rounded-xl py-3 px-3.5 text-xs sm:text-sm transition-all duration-200 flex items-center justify-between gap-2 cursor-pointer text-left ${
                isDayMenuOpen
                  ? isDarkMode
                    ? "bg-black/65 border-emerald-400 ring-2 ring-emerald-400/20 text-white"
                    : "bg-white border-emerald-600 ring-2 ring-emerald-500/20 text-[#0a1912]"
                  : isDarkMode
                    ? "bg-black/50 border-emerald-900/80 hover:border-emerald-500/60 text-white"
                    : "bg-white/90 border-emerald-300/90 hover:border-emerald-500 text-[#0a1912]"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Calendar
                  size={16}
                  className={`shrink-0 ${
                    isDarkMode ? "text-emerald-300" : "text-emerald-700"
                  }`}
                />
                <span className="font-semibold truncate">{selectedDay}</span>
              </div>

              <ChevronDown
                size={16}
                className={`shrink-0 transition-transform duration-200 ${
                  isDayMenuOpen ? "rotate-180" : ""
                } ${isDarkMode ? "text-emerald-300" : "text-emerald-700"}`}
              />
            </button>

            {isDayMenuOpen && (
              <div
                style={menuSurfaceStyle}
                className={`absolute left-0 right-0 mt-1.5 rounded-2xl border shadow-2xl z-40 overflow-hidden backdrop-blur-xl p-1.5 space-y-1 ${
                  isDarkMode
                    ? "border-emerald-500/45 shadow-[0_18px_42px_rgba(0,0,0,0.75)]"
                    : "border-emerald-300 shadow-[0_16px_36px_rgba(16,185,129,0.2)]"
                }`}
              >
                {WEEK_DAYS.map((day) => {
                  const isSelected = selectedDay === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        setSelectedDay(day);
                        setIsDayMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-emerald-600/90 to-teal-600/90 text-white"
                          : isDarkMode
                            ? "text-zinc-200 hover:bg-emerald-950/65 hover:text-white"
                            : "text-[#0a1912] hover:bg-emerald-50"
                      }`}
                    >
                      <span>{day}</span>
                      {isSelected && <Check size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Título */}
        <div className="space-y-2">
          <label className={labelClass}>Título do Treino</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Treino A - Membros Inferiores / Foco em Quadríceps"
            className={inputClass}
            required
          />
        </div>

        {/* Descrição */}
        <div className="space-y-2">
          <label className={labelClass}>
            Descrição / Orientações da Personal
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Realizar 10 minutos de esteira leve antes de iniciar..."
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Composição de Exercícios */}
        <div
          className={`border-t pt-6 space-y-4 ${
            isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
          }`}
        >
          <div className="flex justify-between items-center gap-2">
            <h5
              className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.06em] flex items-center gap-2 truncate ${
                isDarkMode ? "text-white" : "text-[#0a1912]"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  editingIndex !== null
                    ? "bg-amber-400 animate-pulse"
                    : "bg-emerald-400"
                }`}
              />
              <span className="truncate">
                {editingIndex !== null
                  ? `Editando Exercício #${editingIndex + 1}`
                  : "Composição de Exercícios & Instruções"}
              </span>
            </h5>
            <span
              className={`font-mono text-xs font-bold shrink-0 ${
                isDarkMode ? "text-emerald-300" : "text-emerald-800"
              }`}
            >
              ({exercises.length} adicionados)
            </span>
          </div>

          <div
            className={`border p-3.5 sm:p-5 rounded-2xl space-y-4 transition-all ${
              editingIndex !== null
                ? "border-amber-400/60 bg-amber-500/10"
                : isDarkMode
                  ? "bg-black/40 border-emerald-900/80"
                  : "bg-white/75 border-emerald-200/90"
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="Nome do Exercício (Ex: Supino Reto)"
                className={`md:col-span-6 ${inputClass}`}
              />
              <input
                type="text"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                placeholder="Séries (ex: 4)"
                className={`md:col-span-3 font-mono ${inputClass}`}
              />
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="Reps (ex: 12)"
                className={`md:col-span-3 font-mono ${inputClass}`}
              />
            </div>

            {/* Link do GIF + Upload direto do celular/galeria */}
            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <input
                    type="url"
                    value={gifUrl}
                    onChange={(e) => setGifUrl(e.target.value)}
                    placeholder="Cole o link do GIF ou envie da galeria..."
                    className={`${inputClass} pl-10`}
                  />
                  <ImageIcon
                    size={16}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isDarkMode ? "text-emerald-300/75" : "text-emerald-700/75"
                    }`}
                  />
                </div>

                <label
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-all shrink-0 ${
                    isUploadingGif
                      ? "opacity-60 pointer-events-none"
                      : isDarkMode
                        ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-emerald-500/15 border-emerald-500/40 text-emerald-800 hover:bg-emerald-500/25"
                  }`}
                >
                  {isUploadingGif ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Upload size={15} />
                  )}
                  <span>{isUploadingGif ? "Enviando..." : "Enviar GIF"}</span>
                  <input
                    type="file"
                    accept="image/gif,image/*"
                    disabled={isUploadingGif}
                    onChange={handleGifFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p
                className={`text-[10px] font-mono ${
                  isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                }`}
              >
                No celular, você pode escolher um GIF/imagem direto da galeria
                ou colar o link direto.
              </p>
            </div>

            {/* Posição Inicial, Execução e Retorno */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <textarea
                value={initialPosition}
                onChange={(e) => setInitialPosition(e.target.value)}
                placeholder="Posição Inicial (ex: Deite-se no banco reto...)"
                rows={2}
                className={`${inputClass} text-xs resize-none`}
              />
              <textarea
                value={execution}
                onChange={(e) => setExecution(e.target.value)}
                placeholder="Execução (ex: Desça a barra de forma controlada...)"
                rows={2}
                className={`${inputClass} text-xs resize-none`}
              />
              <textarea
                value={returnMovement}
                onChange={(e) => setReturnMovement(e.target.value)}
                placeholder="Retorno (ex: Pressione a barra para cima...)"
                rows={2}
                className={`${inputClass} text-xs resize-none`}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              {editingIndex !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className={`px-4 py-3 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    isDarkMode
                      ? "bg-black/50 border-emerald-900/80 text-zinc-200 hover:border-emerald-400"
                      : "bg-white border-emerald-300 text-[#0a1912] hover:border-emerald-600"
                  }`}
                >
                  Cancelar
                </button>
              )}

              <button
                type="button"
                onClick={handleAddOrUpdateExercise}
                className={`flex-1 py-3 px-4 rounded-xl border border-dashed font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  editingIndex !== null
                    ? "border-amber-400/70 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300"
                    : isDarkMode
                      ? "border-emerald-500/45 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300"
                      : "border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800"
                }`}
              >
                {editingIndex !== null ? (
                  <>
                    <Edit3 size={15} />
                    <span>Salvar Alterações do Exercício</span>
                  </>
                ) : (
                  <>
                    <PlusCircle size={15} />
                    <span>Adicionar Exercício com Instruções</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {exercises.length > 0 && (
            <div
              className={`border rounded-2xl p-3 sm:p-4 space-y-2.5 ${
                isDarkMode
                  ? "bg-black/40 border-emerald-900/80"
                  : "bg-white/80 border-emerald-200/90"
              }`}
            >
              {exercises.map((ex, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-start p-3 rounded-xl border text-sm gap-3 transition-all ${
                    editingIndex === index
                      ? "border-amber-400 shadow-xs"
                      : isDarkMode
                        ? "bg-black/55 border-emerald-950/90"
                        : "bg-white border-emerald-200/90"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                        editingIndex === index
                          ? "bg-amber-500 text-white"
                          : isDarkMode
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-emerald-500/15 text-emerald-800"
                      }`}
                    >
                      {index + 1}
                    </span>

                    <div className="space-y-1 min-w-0 flex-1">
                      <strong
                        className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold block truncate ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      >
                        {ex.name}{" "}
                        <span
                          className={`font-mono text-xs font-bold ${
                            isDarkMode ? "text-emerald-300" : "text-emerald-700"
                          }`}
                        >
                          ({ex.sets || "?"}×{ex.reps || "?"})
                        </span>
                      </strong>

                      {ex.gifUrl && (
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border inline-block ${
                            isDarkMode
                              ? "text-emerald-200 bg-emerald-950/70 border-emerald-800/70"
                              : "text-emerald-800 bg-emerald-50 border-emerald-200"
                          }`}
                        >
                          GIF Vinculado
                        </span>
                      )}

                      {(ex.initialPosition ||
                        ex.execution ||
                        ex.returnMovement) && (
                        <p
                          className={`text-xs line-clamp-1 ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
                          Instruções cadastradas.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditExercise(index)}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        isDarkMode
                          ? "text-emerald-300 hover:bg-emerald-950/70"
                          : "text-emerald-700 hover:bg-emerald-50"
                      }`}
                      title="Editar exercício"
                    >
                      <Edit3 size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openDeleteModal(index)}
                      className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Remover exercício"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-['Orbitron',sans-serif] font-extrabold py-4 rounded-2xl transition-all shadow-[0_0_24px_rgba(16,185,129,0.28)] cursor-pointer tracking-wider uppercase text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.99]"
        >
          <CheckCircle2 size={18} />
          <span>Salvar e Enviar Treino para o Aluno</span>
        </button>
      </form>

      {deleteModal}
    </div>
  );
}
