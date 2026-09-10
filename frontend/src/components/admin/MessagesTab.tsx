import { useState } from "react";
import { MessageSquare, Search, ArrowLeft } from "lucide-react";
import AdminChatPanel from "./AdminChatPanel";

interface Student {
  id: string | number;
  name: string;
  email: string;
}

interface MessagesTabProps {
  students: Student[];
}

export default function MessagesTab({ students }: MessagesTabProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    students[0] || null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  // Estado para controlar a visualização em telas mobile (alterna entre lista e chat aberto)
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setMobileShowChat(true);
  };

  return (
    <div className="space-y-6 w-full overflow-x-hidden">
      <div className="space-y-1">
        <span className="text-xs bg-brand/20 text-brand border border-brand/30 font-semibold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
          Central de Atendimento
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-fg-primary tracking-tight break-words">
          Chat com Alunos
        </h3>
        <p className="text-fg-muted text-xs sm:text-sm">
          Selecione um aluno para conversar em tempo real e tirar dúvidas.
        </p>
      </div>

      {/* Grid Principal do Chat com comportamento responsivo (Mobile com alternância de tela) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-14rem)] min-h-[550px]">
        {/* Coluna Esquerda: Lista de Alunos (Oculta em mobile se o chat estiver aberto) */}
        <div
          className={`lg:col-span-4 bg-surface border border-edge rounded-3xl p-4 flex flex-col h-full overflow-hidden ${
            mobileShowChat ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="relative mb-3 shrink-0">
            <Search size={16} className="absolute left-3 top-3 text-fg-muted" />
            <input
              type="text"
              placeholder="Buscar aluno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-2 border border-edge text-fg-primary rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:border-brand"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
            {filteredStudents.length === 0 ? (
              <p className="text-xs text-fg-muted text-center py-6">
                Nenhum aluno encontrado.
              </p>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                return (
                  <div
                    key={student.id}
                    onClick={() => handleSelectStudent(student)}
                    className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between border ${
                      isSelected
                        ? "bg-brand/10 border-brand/40 text-fg-primary"
                        : "bg-surface-2 border-edge hover:border-brand/20 text-fg-primary"
                    }`}
                  >
                    <div className="min-h-0 min-w-0 pr-2">
                      <strong className="text-sm block truncate">
                        {student.name}
                      </strong>
                      <span className="text-[11px] text-fg-muted block truncate">
                        {student.email}
                      </span>
                    </div>
                    <MessageSquare
                      size={16}
                      className={`shrink-0 ${isSelected ? "text-brand" : "text-fg-muted"}`}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Coluna Direita: Janela de Chat Ativa (Oculta em mobile se nenhum aluno foi aberto) */}
        <div
          className={`lg:col-span-8 h-full flex flex-col min-h-0 ${
            !mobileShowChat ? "hidden lg:flex" : "flex"
          }`}
        >
          {selectedStudent ? (
            <div className="h-full flex flex-col relative">
              {/* Botão de voltar para a lista visível apenas em dispositivos móveis */}
              <div className="lg:hidden pb-3">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="flex items-center gap-2 text-xs font-bold text-brand bg-brand/10 border border-brand/20 px-3.5 py-2 rounded-xl cursor-pointer"
                >
                  <ArrowLeft size={16} /> Voltar para a lista de alunos
                </button>
              </div>

              <div className="flex-1 min-h-0 h-full flex flex-col">
                <AdminChatPanel
                  studentId={selectedStudent.id}
                  studentName={selectedStudent.name}
                />
              </div>
            </div>
          ) : (
            <div className="h-full bg-surface border border-edge rounded-3xl flex flex-col items-center justify-center p-6 text-center">
              <MessageSquare size={40} className="text-brand/30 mb-2" />
              <p className="text-sm font-bold text-fg-primary">
                Nenhum aluno selecionado
              </p>
              <p className="text-xs text-fg-muted">
                Escolha um aluno na lista ao lado para iniciar a conversa.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
