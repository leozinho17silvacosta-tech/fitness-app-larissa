import { Users, Mail, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface StudentsTabProps {
  students: any[];
  onRefresh: () => void;
  token: string | null;
}

export default function StudentsTab({ students }: StudentsTabProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      <div className="space-y-1">
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
          Base de Alunos
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight break-words">
          Meus Alunos Cadastrados
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm">
          Visualize todos os alunos vinculados ao seu painel de personal
          trainer.
        </p>
      </div>

      <div className="bg-surface p-4 sm:p-6 md:p-8 rounded-3xl border border-edge shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-4 border-b border-edge">
          <h4 className="font-bold text-fg-primary text-sm sm:text-base flex items-center gap-2 truncate">
            <Users size={20} className="text-brand shrink-0" /> Lista Geral (
            {students.length})
          </h4>
        </div>

        {students.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Users size={40} className="mx-auto text-fg-muted/40" />
            <p className="text-xs sm:text-sm text-fg-muted">
              Nenhum aluno encontrado na base de dados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {students.map((student) => (
              <div
                key={student.id}
                onClick={() => navigate(`/admin/student-profile/${student.id}`)}
                className="p-4 sm:p-5 bg-surface-2 border border-edge rounded-2xl flex flex-col justify-between space-y-4 shadow-sm transition-all hover:border-brand/50 hover:shadow-md cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Avatar do Aluno com suporte a foto ou inicial */}
                    <div className="w-10 h-10 rounded-full bg-brand/20 text-brand font-bold flex items-center justify-center text-sm border border-brand/30 overflow-hidden shrink-0">
                      {student.avatar_url ? (
                        <img
                          src={student.avatar_url}
                          alt={student.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {student.name
                            ? student.name.charAt(0).toUpperCase()
                            : "A"}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <strong className="text-fg-primary block text-sm sm:text-base truncate group-hover:text-brand transition-colors">
                        {student.name}
                      </strong>
                      <span className="text-xs text-fg-muted flex items-center gap-1 mt-0.5 truncate">
                        <Mail size={12} className="shrink-0" />{" "}
                        <span className="truncate">{student.email}</span>
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-brand/10 text-brand border border-brand/20 font-extrabold uppercase px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                    <ShieldCheck size={12} /> Ativo
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
