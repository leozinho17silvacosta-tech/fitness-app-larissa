import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  Target,
  User,
  Dumbbell,
  Calendar,
  Trash2,
  Edit3,
  Check,
  X,
  AlertTriangle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const MODAL_ANIMATION_MS = 200;

export default function AdminStudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [editRoutineTitle, setEditRoutineTitle] = useState("");
  const [editRoutineDescription, setEditRoutineDescription] = useState("");

  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [editWorkoutTitle, setEditWorkoutTitle] = useState("");
  const [editWorkoutDescription, setEditWorkoutDescription] = useState("");
  const [editWorkoutDay, setEditWorkoutDay] = useState("");

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: "workout" | "routine" | null;
    id: string | null;
  }>({
    isOpen: false,
    type: null,
    id: null,
  });
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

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

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);

      if (!token) {
        throw new Error(
          "Token de autenticação não encontrado. Faça login novamente.",
        );
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [studentRes, workoutsRes, routinesRes] = await Promise.all([
        api.get(`/api/admin/students/${id}`, { headers }),
        api.get(`/api/workouts/${id}`, { headers }),
        api.get(`/api/routines?studentId=${id}`, { headers }),
      ]);

      setStudent(studentRes.data);
      setWorkouts(Array.isArray(workoutsRes.data) ? workoutsRes.data : []);
      setRoutines(Array.isArray(routinesRes.data) ? routinesRes.data : []);
    } catch (err: any) {
      console.error("Erro ao carregar dados do perfil:", err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const closeDeleteModal = () => {
    setIsDeleteModalVisible(false);
    setTimeout(() => {
      setDeleteModal({ isOpen: false, type: null, id: null });
    }, MODAL_ANIMATION_MS);
  };

  useEffect(() => {
    if (!deleteModal.isOpen) return;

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
  }, [deleteModal.isOpen]);

  const handleConfirmDelete = async () => {
    if (!deleteModal.id || !deleteModal.type) return;

    const targetId = deleteModal.id;
    const targetType = deleteModal.type;

    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      if (targetType === "workout") {
        await api.delete(`/api/workouts/${targetId}`, { headers });
        setWorkouts((prev) => prev.filter((w) => w.id !== targetId));
        toast.success("Treino excluído com sucesso!");
      } else if (targetType === "routine") {
        await api.delete(`/api/routines/${targetId}`, { headers });
        setRoutines((prev) => prev.filter((r) => r.id !== targetId));
        toast.success("Rotina excluída com sucesso!");
      }
    } catch (err) {
      console.error("Erro ao excluir:", err);
      toast.error(
        `Erro ao excluir ${targetType === "workout" ? "o treino" : "a rotina"}.`,
      );
    } finally {
      closeDeleteModal();
    }
  };

  const handleSaveWorkoutEdit = async (workoutId: string) => {
    try {
      const targetWorkout = workouts.find((w) => w.id === workoutId);
      await api.put(
        `/api/workouts/${workoutId}`,
        {
          title: editWorkoutTitle,
          description: editWorkoutDescription,
          day: editWorkoutDay,
          exercises: targetWorkout?.exercises || [],
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
      );
      setEditingWorkoutId(null);
      toast.success("Treino atualizado com sucesso!");
      fetchData();
    } catch (err) {
      console.error("Erro ao atualizar treino:", err);
      toast.error("Erro ao atualizar treino.");
    }
  };

  const handleSaveRoutineEdit = async (routineId: string) => {
    try {
      await api.put(
        `/api/routines/${routineId}`,
        { title: editRoutineTitle, description: editRoutineDescription },
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
      );
      setEditingRoutineId(null);
      toast.success("Rotina atualizada com sucesso!");
      fetchData();
    } catch (err) {
      console.error("Erro ao atualizar rotina:", err);
      toast.error("Erro ao atualizar rotina.");
    }
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const inputClass = `w-full border rounded-xl py-2.5 px-3.5 text-xs sm:text-sm transition-all duration-200 focus:outline-none backdrop-blur-sm ${
    isDarkMode
      ? "bg-black/50 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400"
      : "bg-white/90 text-[#0a1912] placeholder-[#5a7367] border-emerald-300/90 focus:border-emerald-600"
  }`;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14 flex flex-col items-center justify-center gap-3">
        <Loader2
          className={`w-7 h-7 animate-spin ${
            isDarkMode ? "text-emerald-400" : "text-emerald-700"
          }`}
        />
        <span
          className={`font-['Orbitron',sans-serif] text-xs uppercase tracking-[0.18em] ${
            isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
          }`}
        >
          Carregando perfil do aluno...
        </span>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div
        style={panelShellStyle}
        className={`p-6 sm:p-10 text-center space-y-4 max-w-md mx-auto mt-6 sm:mt-12 border rounded-2xl sm:rounded-3xl backdrop-blur-xl ${
          isDarkMode ? "border-rose-500/40" : "border-rose-300"
        }`}
      >
        <p className="text-rose-400 font-['Orbitron',sans-serif] font-bold text-xs sm:text-sm uppercase tracking-wider">
          {error || "Aluno não encontrado."}
        </p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-['Orbitron',sans-serif] text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          Voltar
        </button>
      </div>
    );
  }

  const deleteModalPortal =
    deleteModal.isOpen && typeof document !== "undefined"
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
                    Confirmar Exclusão
                  </span>
                  <h4 className="font-['Orbitron',sans-serif] text-sm sm:text-base font-extrabold uppercase tracking-[0.04em] text-white mt-0.5">
                    {deleteModal.type === "workout"
                      ? "Excluir Treino?"
                      : "Excluir Rotina?"}
                  </h4>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 mt-4 leading-relaxed">
                Tem certeza que deseja excluir? Esta ação não poderá ser
                desfeita.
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
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Sim, excluir</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="space-y-5 sm:space-y-6 max-w-4xl mx-auto p-3 sm:p-6 pb-20 relative min-w-0 overflow-x-hidden">
      {/* Barra superior */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className={`inline-flex items-center gap-2 font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3.5 py-2 rounded-xl border cursor-pointer transition-all ${
            isDarkMode
              ? "bg-emerald-950/60 border-emerald-500/35 text-emerald-300 hover:border-emerald-400"
              : "bg-white/90 border-emerald-300 text-emerald-800 hover:border-emerald-600"
          }`}
        >
          <ArrowLeft size={15} />
          <span>Voltar para a listagem</span>
        </button>
      </div>

      {/* Banner e Avatar */}
      <div
        style={panelShellStyle}
        className={`relative rounded-2xl sm:rounded-3xl border overflow-hidden backdrop-blur-xl transition-all duration-300 ${
          isDarkMode
            ? "border-emerald-500/35 shadow-[0_16px_42px_rgba(0,0,0,0.45)]"
            : "border-emerald-400/75 shadow-[0_14px_34px_rgba(16,185,129,0.14)]"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-20" />

        <div className="h-28 sm:h-36 bg-gradient-to-r from-emerald-900/60 via-teal-900/40 to-emerald-950/70 relative overflow-hidden">
          {student.banner_url && (
            <img
              src={student.banner_url}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          )}
          <div
            className={`absolute inset-0 ${
              isDarkMode
                ? "bg-gradient-to-t from-[#101913] via-black/25 to-black/20"
                : "bg-gradient-to-t from-[#ecfdf5] via-black/10 to-transparent"
            }`}
          />
        </div>

        <div className="px-4 sm:px-6 pb-6 relative flex flex-col sm:flex-row items-start sm:items-end justify-between -mt-10 sm:-mt-12 gap-3 sm:gap-4 z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 sm:gap-4 w-full sm:w-auto min-w-0">
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 shadow-lg overflow-hidden flex items-center justify-center font-['Orbitron',sans-serif] font-black text-xl sm:text-2xl shrink-0 ${
                isDarkMode
                  ? "border-[#101913] bg-emerald-500/20 text-emerald-300"
                  : "border-[#ecfdf5] bg-emerald-500/15 text-emerald-800"
              }`}
            >
              {student.avatar_url ? (
                <img
                  src={student.avatar_url}
                  alt={student.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{student.name?.charAt(0).toUpperCase() || "A"}</span>
              )}
            </div>

            <div className="min-w-0">
              <h1
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] truncate ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {student.name}
              </h1>
              <p
                className={`text-xs sm:text-sm font-mono truncate ${
                  isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                }`}
              >
                @{student.nickname || "aluno"}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border shrink-0 ${
              isDarkMode
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
            }`}
          >
            <ShieldCheck size={13} />
            <span>Nível: {student.experience_level || "Iniciante"}</span>
          </span>
        </div>
      </div>

      {/* Informações Contato / Objetivos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-3 sm:space-y-4 overflow-hidden ${
            isDarkMode
              ? "border-emerald-900/75 shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
              : "border-emerald-300/85 shadow-[0_10px_26px_rgba(16,185,129,0.12)]"
          }`}
        >
          <h3
            className={`font-['Orbitron',sans-serif] font-extrabold text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center gap-2 ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <User
              size={17}
              className={
                isDarkMode
                  ? "text-emerald-300 shrink-0"
                  : "text-emerald-700 shrink-0"
              }
            />
            <span>Contato e Informações</span>
          </h3>

          <div
            className={`space-y-2.5 sm:space-y-3 text-xs sm:text-sm font-mono ${
              isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
            }`}
          >
            <p className="flex items-center gap-2 break-all">
              <Mail
                size={15}
                className={
                  isDarkMode
                    ? "text-emerald-300 shrink-0"
                    : "text-emerald-700 shrink-0"
                }
              />
              <span>{student.email}</span>
            </p>
            <p className="flex items-center gap-2 break-all">
              <Phone
                size={15}
                className={
                  isDarkMode
                    ? "text-emerald-300 shrink-0"
                    : "text-emerald-700 shrink-0"
                }
              />
              <span>{student.phone || "Não cadastrado"}</span>
            </p>
          </div>
        </div>

        <div
          style={panelShellStyle}
          className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-3 sm:space-y-4 overflow-hidden ${
            isDarkMode
              ? "border-emerald-900/75 shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
              : "border-emerald-300/85 shadow-[0_10px_26px_rgba(16,185,129,0.12)]"
          }`}
        >
          <h3
            className={`font-['Orbitron',sans-serif] font-extrabold text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center gap-2 ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <Target
              size={17}
              className={
                isDarkMode
                  ? "text-emerald-300 shrink-0"
                  : "text-emerald-700 shrink-0"
              }
            />
            <span>Objetivos e Biografia</span>
          </h3>

          <div
            className={`space-y-3 text-xs sm:text-sm ${
              isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
            }`}
          >
            <div>
              <strong
                className={`font-['Orbitron',sans-serif] text-[10px] uppercase tracking-wider block mb-1 ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-800"
                }`}
              >
                Objetivo:
              </strong>
              <p className="break-words">
                {student.goal || "Nenhum objetivo definido."}
              </p>
            </div>
            <div>
              <strong
                className={`font-['Orbitron',sans-serif] text-[10px] uppercase tracking-wider block mb-1 ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-800"
                }`}
              >
                Biografia:
              </strong>
              <p className="break-words">
                {student.bio || "Nenhuma biografia informada."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Seção de Treinos do Aluno */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-4 overflow-hidden ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
            : "border-emerald-300/85 shadow-[0_10px_26px_rgba(16,185,129,0.12)]"
        }`}
      >
        <h3
          className={`font-['Orbitron',sans-serif] font-extrabold text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center gap-2 ${
            isDarkMode ? "text-white" : "text-[#0a1912]"
          }`}
        >
          <Dumbbell
            size={17}
            className={
              isDarkMode
                ? "text-emerald-300 shrink-0"
                : "text-emerald-700 shrink-0"
            }
          />
          <span>Treinos Cadastrados ({workouts.length})</span>
        </h3>

        {workouts.length === 0 ? (
          <p
            className={`text-xs sm:text-sm font-mono ${
              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
            }`}
          >
            Nenhum treino cadastrado para este aluno.
          </p>
        ) : (
          <div className="space-y-3">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className={`p-3.5 sm:p-4 rounded-2xl border space-y-2.5 ${
                  isDarkMode
                    ? "bg-black/45 border-emerald-950/90"
                    : "bg-white/90 border-emerald-200/90"
                }`}
              >
                {editingWorkoutId === workout.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editWorkoutTitle}
                      onChange={(e) => setEditWorkoutTitle(e.target.value)}
                      className={inputClass}
                      placeholder="Título do treino"
                    />
                    <input
                      type="text"
                      value={editWorkoutDay}
                      onChange={(e) => setEditWorkoutDay(e.target.value)}
                      className={inputClass}
                      placeholder="Dia (Ex: Segunda-feira)"
                    />
                    <textarea
                      value={editWorkoutDescription}
                      onChange={(e) =>
                        setEditWorkoutDescription(e.target.value)
                      }
                      className={`${inputClass} resize-y min-h-[80px]`}
                      placeholder="Descrição do treino"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingWorkoutId(null)}
                        className={`px-3 py-1.5 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider border rounded-xl cursor-pointer inline-flex items-center gap-1 ${
                          isDarkMode
                            ? "bg-black/50 border-emerald-900/80 text-zinc-200"
                            : "bg-white border-emerald-300 text-[#0a1912]"
                        }`}
                      >
                        <X size={13} />
                        <span>Cancelar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveWorkoutEdit(workout.id)}
                        className="px-3.5 py-1.5 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl cursor-pointer inline-flex items-center gap-1"
                      >
                        <Check size={13} />
                        <span>Salvar</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4
                        className={`font-['Orbitron',sans-serif] font-bold text-xs sm:text-sm uppercase truncate ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      >
                        {workout.title || `Treino para ${workout.day}`}
                      </h4>
                      <p
                        className={`text-[11px] sm:text-xs font-mono mt-1 truncate ${
                          isDarkMode
                            ? "text-emerald-300/85"
                            : "text-emerald-800"
                        }`}
                      >
                        Dia: {workout.day} | Exercícios:{" "}
                        {workout.exercises?.length || 0}
                      </p>
                      {workout.description && (
                        <p
                          className={`text-[11px] sm:text-xs mt-1 break-words ${
                            isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                          }`}
                        >
                          {workout.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWorkoutId(workout.id);
                          setEditWorkoutTitle(workout.title || "");
                          setEditWorkoutDescription(workout.description || "");
                          setEditWorkoutDay(workout.day || "");
                        }}
                        className={`p-2 rounded-xl transition-colors cursor-pointer ${
                          isDarkMode
                            ? "text-zinc-300 hover:text-emerald-300 hover:bg-emerald-950/70"
                            : "text-[#3a5246] hover:text-emerald-800 hover:bg-emerald-50"
                        }`}
                        title="Editar Treino"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteModal({
                            isOpen: true,
                            type: "workout",
                            id: workout.id,
                          })
                        }
                        className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Excluir Treino"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seção de Rotinas do Aluno */}
      <div
        style={panelShellStyle}
        className={`relative p-4 sm:p-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl space-y-4 overflow-hidden ${
          isDarkMode
            ? "border-emerald-900/75 shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
            : "border-emerald-300/85 shadow-[0_10px_26px_rgba(16,185,129,0.12)]"
        }`}
      >
        <h3
          className={`font-['Orbitron',sans-serif] font-extrabold text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center gap-2 ${
            isDarkMode ? "text-white" : "text-[#0a1912]"
          }`}
        >
          <Calendar
            size={17}
            className={
              isDarkMode
                ? "text-emerald-300 shrink-0"
                : "text-emerald-700 shrink-0"
            }
          />
          <span>Rotinas Cadastradas ({routines.length})</span>
        </h3>

        {routines.length === 0 ? (
          <p
            className={`text-xs sm:text-sm font-mono ${
              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
            }`}
          >
            Nenhuma rotina cadastrada para este aluno.
          </p>
        ) : (
          <div className="space-y-3">
            {routines.map((routine) => (
              <div
                key={routine.id}
                className={`p-3.5 sm:p-4 rounded-2xl border space-y-2.5 ${
                  isDarkMode
                    ? "bg-black/45 border-emerald-950/90"
                    : "bg-white/90 border-emerald-200/90"
                }`}
              >
                {editingRoutineId === routine.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editRoutineTitle}
                      onChange={(e) => setEditRoutineTitle(e.target.value)}
                      className={inputClass}
                      placeholder="Título da rotina"
                    />
                    <textarea
                      value={editRoutineDescription}
                      onChange={(e) =>
                        setEditRoutineDescription(e.target.value)
                      }
                      className={`${inputClass} resize-y min-h-[80px]`}
                      placeholder="Descrição da rotina"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingRoutineId(null)}
                        className={`px-3 py-1.5 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider border rounded-xl cursor-pointer inline-flex items-center gap-1 ${
                          isDarkMode
                            ? "bg-black/50 border-emerald-900/80 text-zinc-200"
                            : "bg-white border-emerald-300 text-[#0a1912]"
                        }`}
                      >
                        <X size={13} />
                        <span>Cancelar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveRoutineEdit(routine.id)}
                        className="px-3.5 py-1.5 font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl cursor-pointer inline-flex items-center gap-1"
                      >
                        <Check size={13} />
                        <span>Salvar</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4
                        className={`font-['Orbitron',sans-serif] font-bold text-xs sm:text-sm uppercase truncate ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      >
                        {routine.title}
                      </h4>
                      <p
                        className={`text-[11px] sm:text-xs mt-1 break-words ${
                          isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                        }`}
                      >
                        {routine.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoutineId(routine.id);
                          setEditRoutineTitle(routine.title);
                          setEditRoutineDescription(routine.description);
                        }}
                        className={`p-2 rounded-xl transition-colors cursor-pointer ${
                          isDarkMode
                            ? "text-zinc-300 hover:text-emerald-300 hover:bg-emerald-950/70"
                            : "text-[#3a5246] hover:text-emerald-800 hover:bg-emerald-50"
                        }`}
                        title="Editar Rotina"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteModal({
                            isOpen: true,
                            type: "routine",
                            id: routine.id,
                          })
                        }
                        className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Excluir Rotina"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteModalPortal}
    </div>
  );
}
