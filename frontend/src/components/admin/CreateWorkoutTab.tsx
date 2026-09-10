import { useState } from "react";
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
  token: string | null; // Opcional se você estiver pegando o token pelo interceptor do Axios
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

export default function CreateWorkoutTab({ students }: CreateWorkoutTabProps) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedDay, setSelectedDay] = useState("Segunda-feira");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Estados para os campos detalhados do exercício
  const [exerciseName, setExerciseName] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [initialPosition, setInitialPosition] = useState("");
  const [execution, setExecution] = useState("");
  const [returnMovement, setReturnMovement] = useState("");

  const [exercises, setExercises] = useState<Exercise[]>([]);

  // Estados para controle de Edição e Modal de Exclusão
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [exerciseToDeleteIndex, setExerciseToDeleteIndex] = useState<
    number | null
  >(null);

  const resetExerciseForm = () => {
    setExerciseName("");
    setSets("");
    setReps("");
    setGifUrl("");
    setInitialPosition("");
    setExecution("");
    setReturnMovement("");
  };

  const handleAddOrUpdateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseName.trim()) {
      toast.error("Informe o nome do exercício.");
      return;
    }

    const exerciseData: Exercise = {
      name: exerciseName,
      sets,
      reps,
      gifUrl,
      initialPosition,
      execution,
      returnMovement,
    };

    if (editingIndex !== null) {
      // Modo de edição
      const updatedExercises = [...exercises];
      updatedExercises[editingIndex] = exerciseData;
      setExercises(updatedExercises);
      setEditingIndex(null);
      toast.success("Exercício atualizado com sucesso!");
    } else {
      // Modo de adição
      setExercises([...exercises, exerciseData]);
      toast.success("Exercício adicionado à lista!");
    }

    // Limpar campos do exercício após adicionar/editar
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

    // Rolar suavemente para o formulário de exercício se necessário
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    resetExerciseForm();
    toast("Edição cancelada.", { icon: "ℹ️" });
  };

  const openDeleteModal = (index: number) => {
    setExerciseToDeleteIndex(index);
    setIsConfirmOpen(true);
  };

  const confirmDeleteExercise = () => {
    if (exerciseToDeleteIndex !== null) {
      // Se estava editando o item que foi excluído, cancela a edição
      if (editingIndex === exerciseToDeleteIndex) {
        handleCancelEdit();
      } else if (
        editingIndex !== null &&
        editingIndex > exerciseToDeleteIndex
      ) {
        setEditingIndex(editingIndex - 1);
      }

      setExercises(exercises.filter((_, i) => i !== exerciseToDeleteIndex));
      toast.success("Exercício removido.");
    }
    setIsConfirmOpen(false);
    setExerciseToDeleteIndex(null);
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
      // Usando a instância centralizada 'api' (a baseURL e o token já vão automaticamente)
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
      setSelectedDay("Segunda-feira");
      setExercises([]);
      setEditingIndex(null);
      resetExerciseForm();
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Erro ao criar treino. Tente novamente.");
    }
  };

  return (
    <div className="space-y-6 w-full overflow-x-hidden relative">
      {/* Cabeçalho */}
      <div className="space-y-1">
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
          Gestão de Alunos & Performance
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight break-words">
          Criador de Planilhas de Treino
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm">
          Selecione o aluno, o dia da semana e estruture os exercícios com GIFs
          e instruções detalhadas.
        </p>
      </div>

      {/* Formulário Principal */}
      <form
        onSubmit={handleCreateWorkout}
        className="bg-surface p-4 sm:p-6 md:p-8 rounded-3xl border border-edge shadow-sm space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-edge">
          <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
            <Dumbbell size={22} />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-fg-primary text-sm sm:text-base truncate">
              Novo Bloco de Treinamento
            </h4>
            <p className="text-xs text-fg-muted truncate">
              Preencha os campos abaixo para atribuir à conta do aluno.
            </p>
          </div>
        </div>

        {/* Grid para Aluno e Dia da Semana */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
              Selecione o Aluno
            </label>
            <div className="relative">
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all appearance-none cursor-pointer pr-10 truncate"
                required
              >
                <option value="" className="bg-surface text-fg-muted">
                  Escolha um aluno cadastrado...
                </option>
                {students.map((student) => (
                  <option
                    key={student.id}
                    value={student.id}
                    className="bg-surface text-fg-primary"
                  >
                    {student.name} ({student.email})
                  </option>
                ))}
              </select>
              <Users
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
              Dia da Semana
            </label>
            <div className="relative">
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all appearance-none cursor-pointer pr-10"
                required
              >
                {WEEK_DAYS.map((day) => (
                  <option
                    key={day}
                    value={day}
                    className="bg-surface text-fg-primary"
                  >
                    {day}
                  </option>
                ))}
              </select>
              <Calendar
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Título do Treino */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
            Título do Treino
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Treino A - Membros Inferiores / Foco em Quadríceps"
            className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
            required
          />
        </div>

        {/* Descrição / Orientações */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
            Descrição / Orientações da Personal
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Realizar 10 minutos de esteira leve antes de iniciar..."
            rows={3}
            className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60 resize-none"
          />
        </div>

        {/* Adicionar / Editar Exercícios com Detalhes */}
        <div className="border-t border-edge pt-6 space-y-4">
          <div className="flex justify-between items-center gap-2">
            <h5 className="font-bold text-fg-primary text-xs sm:text-sm flex items-center gap-2 truncate">
              <span
                className={`w-2 h-2 rounded-full ${
                  editingIndex !== null
                    ? "bg-amber-500 animate-pulse"
                    : "bg-brand"
                } shrink-0`}
              ></span>
              <span className="truncate">
                {editingIndex !== null
                  ? `Editando Exercício #${editingIndex + 1}`
                  : "Composição de Exercícios & Instruções"}
              </span>
            </h5>
            <span className="text-xs text-fg-muted shrink-0">
              ({exercises.length} adicionados)
            </span>
          </div>

          <div
            className={`bg-surface-2 border ${
              editingIndex !== null
                ? "border-amber-500/50 bg-amber-500/5"
                : "border-edge"
            } p-3 sm:p-4 rounded-2xl space-y-4 transition-all`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="Nome do Exercício (Ex: Supino Reto)"
                className="md:col-span-6 p-3 bg-surface border border-edge rounded-xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
              />
              <input
                type="text"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                placeholder="Séries (ex: 4)"
                className="md:col-span-3 p-3 bg-surface border border-edge rounded-xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
              />
              <input
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="Reps (ex: 12)"
                className="md:col-span-3 p-3 bg-surface border border-edge rounded-xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
              />
            </div>

            {/* Link do GIF */}
            <div className="relative">
              <input
                type="url"
                value={gifUrl}
                onChange={(e) => setGifUrl(e.target.value)}
                placeholder="Link do GIF do Google (URL da imagem/gif)"
                className="w-full p-3 pl-10 bg-surface border border-edge rounded-xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
              />
              <ImageIcon
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none"
              />
            </div>

            {/* Posição Inicial, Execução e Retorno */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <textarea
                value={initialPosition}
                onChange={(e) => setInitialPosition(e.target.value)}
                placeholder="Posição Inicial (ex: Deite-se no banco reto...)"
                rows={2}
                className="p-3 bg-surface border border-edge rounded-xl text-fg-primary text-xs focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60 resize-none"
              />
              <textarea
                value={execution}
                onChange={(e) => setExecution(e.target.value)}
                placeholder="Execução (ex: Desça a barra de forma controlada...)"
                rows={2}
                className="p-3 bg-surface border border-edge rounded-xl text-fg-primary text-xs focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60 resize-none"
              />
              <textarea
                value={returnMovement}
                onChange={(e) => setReturnMovement(e.target.value)}
                placeholder="Retorno (ex: Pressione a barra para cima...)"
                rows={2}
                className="p-3 bg-surface border border-edge rounded-xl text-fg-primary text-xs focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60 resize-none"
              />
            </div>

            <div className="flex gap-2">
              {editingIndex !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-3 rounded-xl border border-edge bg-surface text-fg-muted hover:text-fg-primary text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              )}
              <button
                type="button"
                onClick={handleAddOrUpdateExercise}
                className={`flex-1 py-3 px-4 rounded-xl border border-dashed ${
                  editingIndex !== null
                    ? "border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400"
                    : "border-brand/40 bg-brand/5 hover:bg-brand/10 text-brand"
                } text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2`}
              >
                {editingIndex !== null ? (
                  <>
                    <Edit3 size={16} /> Salvar Alterações do Exercício
                  </>
                ) : (
                  <>
                    <PlusCircle size={16} /> Adicionar Exercício com Instruções
                  </>
                )}
              </button>
            </div>
          </div>

          {exercises.length > 0 && (
            <div className="bg-surface-2 border border-edge rounded-2xl p-3 sm:p-4 space-y-2 mt-4">
              {exercises.map((ex, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-start p-3 bg-surface border ${
                    editingIndex === index
                      ? "border-amber-500 shadow-sm"
                      : "border-edge"
                  } rounded-xl text-sm gap-3 transition-all`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`w-6 h-6 rounded-lg ${
                        editingIndex === index
                          ? "bg-amber-500 text-white"
                          : "bg-brand/10 text-brand"
                      } font-bold text-xs flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      {index + 1}
                    </span>
                    <div className="space-y-1 min-w-0 flex-1">
                      <strong className="text-fg-primary block truncate">
                        {ex.name}{" "}
                        <span className="text-xs font-normal text-brand">
                          ({ex.sets || "?"}×{ex.reps || "?"})
                        </span>
                      </strong>
                      {ex.gifUrl && (
                        <span className="text-[10px] text-fg-muted bg-surface-2 px-2 py-0.5 rounded border border-edge inline-block">
                          GIF Vinculado
                        </span>
                      )}
                      {(ex.initialPosition ||
                        ex.execution ||
                        ex.returnMovement) && (
                        <p className="text-xs text-fg-muted line-clamp-1">
                          Instruções cadastradas.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditExercise(index)}
                      className="text-brand hover:opacity-80 p-2 cursor-pointer transition-colors"
                      title="Editar exercício"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(index)}
                      className="text-red-400 hover:text-red-500 p-2 cursor-pointer transition-colors"
                      title="Remover exercício"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-brand hover:opacity-90 text-white font-bold py-4 rounded-2xl transition-all shadow-sm cursor-pointer tracking-wide text-sm flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={18} /> Salvar e Enviar Treino para o Aluno
        </button>
      </form>

      {/* Modal de Confirmação Customizado Estilizado */}
      {isConfirmOpen && (
        <div className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-surface rounded-xl p-5 shadow-2xl border border-gray-100 dark:border-edge w-full max-w-xs text-center space-y-4">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-800 dark:text-fg-primary text-base">
                Remover Exercício?
              </h4>
              <p className="text-xs text-gray-500 dark:text-fg-muted mt-1">
                Isso excluirá permanentemente este exercício da lista atual
                deste treino.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="flex-1 bg-gray-100 dark:bg-surface-2 hover:bg-gray-200 text-gray-700 dark:text-fg-primary py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteExercise}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Sim, remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
