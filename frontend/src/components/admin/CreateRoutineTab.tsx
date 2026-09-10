import { useState } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import { Dumbbell, Users, CheckCircle2 } from "lucide-react";

interface CreateRoutineTabProps {
  students: any[];
  token: string | null;
}

export default function CreateRoutineTab({ students }: CreateRoutineTabProps) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [routineTitle, setRoutineTitle] = useState("");
  const [routineDescription, setRoutineDescription] = useState("");

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudent) {
      toast.error("Selecione um aluno.");
      return;
    }

    const loadingToast = toast.loading("Criando e enviando rotina...");

    try {
      // Utilizando a instância centralizada 'api' (a baseURL e o token já são configurados automaticamente)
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
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Erro ao criar rotina. Tente novamente.");
    }
  };

  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      <div className="space-y-1">
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
          Planejamento Semanal
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight break-words">
          Criar Rotina para o Aluno
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm">
          Defina as diretrizes de rotina e frequência semanal para o aluno
          selecionado.
        </p>
      </div>

      <form
        onSubmit={handleCreateRoutine}
        className="bg-surface p-4 sm:p-6 md:p-8 rounded-3xl border border-edge shadow-sm space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-edge">
          <div className="p-2.5 bg-brand/10 text-brand rounded-xl border border-brand/20 shrink-0">
            <Dumbbell size={22} />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-fg-primary text-sm sm:text-base truncate">
              Nova Rotina de Hábitos
            </h4>
            <p className="text-xs text-fg-muted truncate">
              Estabeleça metas de constância para o aluno.
            </p>
          </div>
        </div>

        {/* Selecionar Aluno */}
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

        {/* Título da Rotina */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
            Título da Rotina
          </label>
          <input
            type="text"
            value={routineTitle}
            onChange={(e) => setRoutineTitle(e.target.value)}
            placeholder="Ex: Rotina de Descanso e Hidratação Semanal"
            className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60"
            required
          />
        </div>

        {/* Descrição Detalhada */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-fg-muted">
            Descrição / Metas da Rotina
          </label>
          <textarea
            value={routineDescription}
            onChange={(e) => setRoutineDescription(e.target.value)}
            placeholder="Ex: Beber pelo menos 3 litros de água por dia e dormir 8 horas nas noites de treino."
            rows={4}
            className="w-full p-3.5 bg-surface-2 border border-edge rounded-2xl text-fg-primary text-sm focus:outline-none focus:border-brand transition-all placeholder:text-fg-muted/60 resize-none"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-brand hover:opacity-90 text-white font-bold py-4 rounded-2xl transition-all shadow-sm cursor-pointer tracking-wide text-sm flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={18} /> Salvar e Enviar Rotina
        </button>
      </form>
    </div>
  );
}
