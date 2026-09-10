import { useEffect, useState } from "react";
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
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "../../services/api";

export default function AdminStudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para edição inline de rotinas
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null);
  const [editRoutineTitle, setEditRoutineTitle] = useState("");
  const [editRoutineDescription, setEditRoutineDescription] = useState("");

  // Estados para edição inline de treinos
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [editWorkoutTitle, setEditWorkoutTitle] = useState("");
  const [editWorkoutDescription, setEditWorkoutDescription] = useState("");
  const [editWorkoutDay, setEditWorkoutDay] = useState("");

  // 🚀 Estados para o Modal de Confirmação Customizado
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: "workout" | "routine" | null;
    id: string | null;
  }>({
    isOpen: false,
    type: null,
    id: null,
  });

  const token = localStorage.getItem("@FitnessApp:token");

  const fetchData = async () => {
    try {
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
      setWorkouts(workoutsRes.data);
      setRoutines(routinesRes.data);
    } catch (err: any) {
      console.error("Erro ao carregar dados do perfil:", err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // 🚀 Função para confirmar a exclusão via Modal
  const handleConfirmDelete = async () => {
    if (!deleteModal.id || !deleteModal.type) return;

    try {
      const headers = { Authorization: `Bearer ${token}` };

      if (deleteModal.type === "workout") {
        await api.delete(`/api/workouts/${deleteModal.id}`, { headers });
        setWorkouts(workouts.filter((w) => w.id !== deleteModal.id));
        toast.success("Treino excluído com sucesso!");
      } else if (deleteModal.type === "routine") {
        await api.delete(`/api/routines/${deleteModal.id}`, { headers });
        setRoutines(routines.filter((r) => r.id !== deleteModal.id));
        toast.success("Rotina excluída com sucesso!");
      }
    } catch (err) {
      console.error("Erro ao excluir:", err);
      toast.error(
        `Erro ao excluir ${deleteModal.type === "workout" ? "o treino" : "a rotina"}.`,
      );
    } finally {
      setDeleteModal({ isOpen: false, type: null, id: null });
    }
  };

  // Função para salvar edição do treino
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
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setEditingWorkoutId(null);
      toast.success("Treino atualizado com sucesso!");
      fetchData();
    } catch (err) {
      console.error("Erro ao atualizar treino:", err);
      toast.error("Erro ao atualizar treino.");
    }
  };

  // Função para salvar edição da rotina
  const handleSaveRoutineEdit = async (routineId: string) => {
    try {
      await api.put(
        `/api/routines/${routineId}`,
        { title: editRoutineTitle, description: editRoutineDescription },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setEditingRoutineId(null);
      toast.success("Rotina atualizada com sucesso!");
      fetchData();
    } catch (err) {
      console.error("Erro ao atualizar rotina:", err);
      toast.error("Erro ao atualizar rotina.");
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-fg-muted">
        Carregando perfil do aluno...
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="p-6 sm:p-12 text-center space-y-4 max-w-md mx-auto mt-6 sm:mt-12 bg-surface border border-edge rounded-3xl">
        <p className="text-red-500 font-bold text-sm sm:text-base">
          {error || "Aluno não encontrado."}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-brand text-white rounded-xl text-sm font-bold cursor-pointer"
        >
          Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto p-3 sm:p-6 pb-20 relative min-w-0 overflow-x-hidden">
      <Toaster position="top-right" />

      {/* 🚀 Modal de Confirmação Customizado Estilizado */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface rounded-xl p-5 shadow-2xl border border-edge w-full max-w-xs text-center space-y-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-fg-primary text-base">
                {deleteModal.type === "workout"
                  ? "Excluir Treino?"
                  : "Excluir Rotina?"}
              </h4>
              <p className="text-xs text-fg-muted mt-1">
                Tem certeza que deseja excluir? Esta ação não poderá ser
                desfeita.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() =>
                  setDeleteModal({ isOpen: false, type: null, id: null })
                }
                className="flex-1 bg-surface-2 hover:bg-edge/40 text-fg-primary py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-edge"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra superior */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-brand font-bold hover:underline cursor-pointer"
        >
          <ArrowLeft size={16} /> Voltar para a listagem
        </button>
      </div>

      {/* Banner e Avatar */}
      <div className="bg-surface rounded-3xl border border-edge overflow-hidden shadow-sm">
        <div className="h-28 sm:h-32 bg-gradient-to-r from-brand/40 to-brand/10 relative">
          {student.banner_url && (
            <img
              src={student.banner_url}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="px-4 sm:px-6 pb-6 relative flex flex-col sm:flex-row items-start sm:items-end justify-between -mt-10 sm:-mt-12 gap-3 sm:gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 sm:gap-4 w-full sm:w-auto">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-surface border-4 border-surface shadow-md overflow-hidden flex items-center justify-center bg-brand/25 text-brand font-black text-xl sm:text-2xl shrink-0">
              {student.avatar_url ? (
                <img
                  src={student.avatar_url}
                  alt={student.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{student.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-fg-primary truncate">
                {student.name}
              </h1>
              <p className="text-xs sm:text-sm text-fg-muted truncate">
                @{student.nickname || "aluno"}
              </p>
            </div>
          </div>
          <span className="text-[11px] sm:text-xs bg-brand/10 text-brand border border-brand/20 font-bold uppercase px-3 py-1.5 rounded-full shrink-0">
            Nível: {student.experience_level || "Iniciante"}
          </span>
        </div>
      </div>

      {/* Informações Contato / Objetivos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge space-y-3 sm:space-y-4">
          <h3 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2">
            <User size={18} className="text-brand shrink-0" /> Contato e
            Informações
          </h3>
          <div className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-fg-muted">
            <p className="flex items-center gap-2 break-all">
              <Mail size={16} className="text-brand shrink-0" /> {student.email}
            </p>
            <p className="flex items-center gap-2 break-all">
              <Phone size={16} className="text-brand shrink-0" />{" "}
              {student.phone || "Não cadastrado"}
            </p>
          </div>
        </div>

        <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge space-y-3 sm:space-y-4">
          <h3 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2">
            <Target size={18} className="text-brand shrink-0" /> Objetivos e
            Biografia
          </h3>
          <div className="space-y-3 text-xs sm:text-sm text-fg-muted">
            <div>
              <strong className="text-fg-primary block mb-1">Objetivo:</strong>
              <p className="break-words">
                {student.goal || "Nenhum objetivo definido."}
              </p>
            </div>
            <div>
              <strong className="text-fg-primary block mb-1">Biografia:</strong>
              <p className="break-words">
                {student.bio || "Nenhuma biografia informada."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Seção de Treinos do Aluno com Edição Inline */}
      <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge space-y-4">
        <h3 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2">
          <Dumbbell size={18} className="text-brand shrink-0" /> Treinos
          Cadastrados ({workouts.length})
        </h3>
        {workouts.length === 0 ? (
          <p className="text-xs sm:text-sm text-fg-muted">
            Nenhum treino cadastrado para este aluno.
          </p>
        ) : (
          <div className="space-y-3">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className="p-3.5 sm:p-4 bg-surface-2 rounded-2xl border border-edge space-y-2.5"
              >
                {editingWorkoutId === workout.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editWorkoutTitle}
                      onChange={(e) => setEditWorkoutTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-surface border border-edge rounded-xl text-xs sm:text-sm text-fg-primary"
                      placeholder="Título do treino"
                    />
                    <input
                      type="text"
                      value={editWorkoutDay}
                      onChange={(e) => setEditWorkoutDay(e.target.value)}
                      className="w-full px-3 py-2 bg-surface border border-edge rounded-xl text-xs sm:text-sm text-fg-primary"
                      placeholder="Dia (Ex: Segunda-feira)"
                    />
                    <textarea
                      value={editWorkoutDescription}
                      onChange={(e) =>
                        setEditWorkoutDescription(e.target.value)
                      }
                      className="w-full px-3 py-2 bg-surface border border-edge rounded-xl text-xs sm:text-sm text-fg-primary resize-y min-h-[80px]"
                      placeholder="Descrição do treino"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setEditingWorkoutId(null)}
                        className="px-3 py-1.5 text-xs bg-surface border border-edge rounded-lg cursor-pointer text-fg-primary"
                      >
                        <X size={14} className="inline mr-1" /> Cancelar
                      </button>
                      <button
                        onClick={() => handleSaveWorkoutEdit(workout.id)}
                        className="px-3 py-1.5 text-xs bg-brand text-white rounded-lg cursor-pointer font-bold"
                      >
                        <Check size={14} className="inline mr-1" /> Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs sm:text-sm text-fg-primary truncate">
                        {workout.title || `Treino para ${workout.day}`}
                      </h4>
                      <p className="text-[11px] sm:text-xs text-fg-muted mt-1 truncate">
                        Dia: {workout.day} | Exercícios:{" "}
                        {workout.exercises?.length || 0}
                      </p>
                      {workout.description && (
                        <p className="text-[11px] sm:text-xs text-fg-muted mt-1 break-words">
                          {workout.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingWorkoutId(workout.id);
                          setEditWorkoutTitle(workout.title || "");
                          setEditWorkoutDescription(workout.description || "");
                          setEditWorkoutDay(workout.day || "");
                        }}
                        className="p-1.5 sm:p-2 text-fg-muted hover:text-fg-primary hover:bg-surface rounded-xl transition-colors cursor-pointer"
                        title="Editar Treino"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() =>
                          setDeleteModal({
                            isOpen: true,
                            type: "workout",
                            id: workout.id,
                          })
                        }
                        className="p-1.5 sm:p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Excluir Treino"
                      >
                        <Trash2 size={16} />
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
      <div className="bg-surface p-4 sm:p-6 rounded-3xl border border-edge space-y-4">
        <h3 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2">
          <Calendar size={18} className="text-brand shrink-0" /> Rotinas
          Cadastradas ({routines.length})
        </h3>
        {routines.length === 0 ? (
          <p className="text-xs sm:text-sm text-fg-muted">
            Nenhuma rotina cadastrada para este aluno.
          </p>
        ) : (
          <div className="space-y-3">
            {routines.map((routine) => (
              <div
                key={routine.id}
                className="p-3.5 sm:p-4 bg-surface-2 rounded-2xl border border-edge space-y-2.5"
              >
                {editingRoutineId === routine.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editRoutineTitle}
                      onChange={(e) => setEditRoutineTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-surface border border-edge rounded-xl text-xs sm:text-sm text-fg-primary"
                      placeholder="Título da rotina"
                    />
                    <textarea
                      value={editRoutineDescription}
                      onChange={(e) =>
                        setEditRoutineDescription(e.target.value)
                      }
                      className="w-full px-3 py-2 bg-surface border border-edge rounded-xl text-xs sm:text-sm text-fg-primary resize-y min-h-[80px]"
                      placeholder="Descrição da rotina"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setEditingRoutineId(null)}
                        className="px-3 py-1.5 text-xs bg-surface border border-edge rounded-lg cursor-pointer text-fg-primary"
                      >
                        <X size={14} className="inline mr-1" /> Cancelar
                      </button>
                      <button
                        onClick={() => handleSaveRoutineEdit(routine.id)}
                        className="px-3 py-1.5 text-xs bg-brand text-white rounded-lg cursor-pointer font-bold"
                      >
                        <Check size={14} className="inline mr-1" /> Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs sm:text-sm text-fg-primary truncate">
                        {routine.title}
                      </h4>
                      <p className="text-[11px] sm:text-xs text-fg-muted mt-1 break-words">
                        {routine.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingRoutineId(routine.id);
                          setEditRoutineTitle(routine.title);
                          setEditRoutineDescription(routine.description);
                        }}
                        className="p-1.5 sm:p-2 text-fg-muted hover:text-fg-primary hover:bg-surface rounded-xl transition-colors cursor-pointer"
                        title="Editar Rotina"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() =>
                          setDeleteModal({
                            isOpen: true,
                            type: "routine",
                            id: routine.id,
                          })
                        }
                        className="p-1.5 sm:p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                        title="Excluir Rotina"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
