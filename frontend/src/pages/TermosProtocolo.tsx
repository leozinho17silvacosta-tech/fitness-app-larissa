import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

interface TermosProtocoloProps {
  onAccept?: () => void;
}

export const TermosProtocolo: React.FC<TermosProtocoloProps> = ({
  onAccept,
}) => {
  const [accepted, setAccepted] = useState(false);
  const navigate = useNavigate();

  const handleConfirm = () => {
    if (!accepted) {
      toast.error("Você precisa ler e aceitar os termos para continuar.");
      return;
    }
    toast.success("Termos de Protocolo aceitos com sucesso!");
    if (onAccept) onAccept();

    navigate("/register");
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 sm:space-y-6 p-3 sm:p-6 text-fg-primary">
      {/* Botão de Voltar */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/register")}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wider uppercase text-fg-muted hover:text-brand transition-colors cursor-pointer group"
        >
          <span className="material-symbols-outlined text-[18px] sm:text-[20px] transition-transform group-hover:-translate-x-1">
            arrow_back
          </span>
          Voltar para o Cadastro
        </button>
      </div>

      {/* Cabeçalho */}
      <div className="border-b pb-4 sm:pb-6 border-edge space-y-1.5 sm:space-y-2">
        <div className="text-[11px] sm:text-[12px] font-extrabold tracking-widest uppercase text-brand">
          LEGAL & CONDIÇÕES DE USO
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
          Termos de Protocolo
        </h2>
        <p className="text-xs sm:text-sm text-fg-muted leading-relaxed">
          Última atualização: Setembro de 2026. Leia atentamente as diretrizes
          de segurança, uso e responsabilidade do nosso protocolo de treinamento
          e evolução.
        </p>
      </div>

      {/* Conteúdo dos Termos (Card com Scroll estilizado) */}
      <div className="bg-surface border border-edge rounded-2xl p-4 sm:p-6 shadow-xl space-y-5 sm:space-y-6 max-h-[420px] sm:max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {/* Seção 1 */}
        <div className="space-y-2">
          <h3 className="text-sm sm:text-base font-extrabold uppercase flex items-center gap-2 text-brand">
            <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0">
              verified_user
            </span>
            1. Natureza do Serviço e Isenção de Responsabilidade Médica
          </h3>
          <p className="text-[11px] sm:text-xs text-fg-muted leading-relaxed">
            As ferramentas, sugestões de treinos, dietas e acompanhamentos de
            peso disponibilizados nesta plataforma têm caráter exclusivamente
            informativo e de suporte à rotina de autocuidado. Este sistema não
            substitui a avaliação, o diagnóstico ou o acompanhamento
            profissional de médicos, educadores físicos, nutricionistas ou
            fisioterapeutas.
          </p>
        </div>

        <hr className="border-edge" />

        {/* Seção 2 */}
        <div className="space-y-2">
          <h3 className="text-sm sm:text-base font-extrabold uppercase flex items-center gap-2 text-brand">
            <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0">
              fitness_center
            </span>
            2. Execução dos Exercícios e Cargas
          </h3>
          <p className="text-[11px] sm:text-xs text-fg-muted leading-relaxed">
            O usuário é inteiramente responsável por avaliar sua condição física
            antes de iniciar qualquer atividade física ou registrar cargas e
            recordes pessoais (PRs). Caso sinta dores, tonturas, falta de ar ou
            mal-estar durante os treinos, a execução deve ser interrompida
            imediatamente e um profissional de saúde qualificado deve ser
            consultado.
          </p>
        </div>

        <hr className="border-edge" />

        {/* Seção 3 */}
        <div className="space-y-2">
          <h3 className="text-sm sm:text-base font-extrabold uppercase flex items-center gap-2 text-brand">
            <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0">
              lock
            </span>
            3. Privacidade, Fotos e Dados Pessoais
          </h3>
          <p className="text-[11px] sm:text-xs text-fg-muted leading-relaxed">
            Os registros de evolução corporal (fotos de frente, lado e costas,
            pesos e anotações) são armazenados com foco na sua privacidade. A
            plataforma utiliza padrões de segurança para proteger suas
            informações confidenciais contra acessos não autorizados. Seus dados
            de imagem e progresso não serão comercializados ou compartilhados
            com terceiros sem o seu consentimento expresso.
          </p>
        </div>

        <hr className="border-edge" />

        {/* Seção 4 */}
        <div className="space-y-2">
          <h3 className="text-sm sm:text-base font-extrabold uppercase flex items-center gap-2 text-brand">
            <span className="material-symbols-outlined text-[18px] sm:text-[20px] shrink-0">
              update
            </span>
            4. Atualizações e Modificações do Protocolo
          </h3>
          <p className="text-[11px] sm:text-xs text-fg-muted leading-relaxed">
            Estes Termos de Protocolo poderão ser atualizados periodicamente
            para refletir melhorias no sistema, novas funcionalidades ou
            adequações legais. O uso contínuo da plataforma após alterações
            constitui a concordância tácita com a nova versão dos termos.
          </p>
        </div>
      </div>

      {/* Área de Aceitação e Confirmação */}
      <div className="bg-surface border border-edge rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 w-5 h-5 sm:w-4 sm:h-4 rounded border-edge text-brand focus:ring-brand accent-[var(--brand)] cursor-pointer shrink-0"
          />
          <span className="text-xs text-fg-primary group-hover:text-brand transition-colors font-medium leading-relaxed">
            Li e compreendi os{" "}
            <strong className="font-bold">Termos de Protocolo</strong>, isenções
            de responsabilidade e diretrizes de privacidade do aplicativo.
          </span>
        </label>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!accepted}
          className="w-full font-extrabold py-3.5 sm:py-3 tracking-widest text-sm transition-all disabled:opacity-50 cursor-pointer uppercase rounded-xl shadow-lg bg-brand hover:opacity-90 text-white shadow-black/20 flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">
            done_all
          </span>
          Concordar e Continuar
        </button>
      </div>

      {/* Footer com link para o portfólio */}
      <footer className="pt-4 sm:pt-6 pb-4 border-t border-edge flex flex-col sm:flex-row items-center justify-between text-xs text-fg-muted gap-2 text-center sm:text-left">
        <p>
          &copy; {new Date().getFullYear()} Larissa Vitória | Saúde &
          Performance. Todos os direitos reservados.
        </p>
        <p className="font-medium text-fg-primary">
          Desenvolvido por{" "}
          <a
            href="https://developerportfolio-woad.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand font-bold hover:underline transition-all"
          >
            Leonardo Costa
          </a>
        </p>
      </footer>
    </div>
  );
};
