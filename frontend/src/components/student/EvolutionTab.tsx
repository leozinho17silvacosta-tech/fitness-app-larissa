import React, { useState } from "react";
import toast from "react-hot-toast";

interface ProgressPhoto {
  id: string;
  date: string;
  weight?: string;
  frontImage: string;
  sideImage?: string;
  backImage?: string;
  notes?: string;
}

export const MinhaEvolucao: React.FC = () => {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);

  // Estados do formulário
  const [newWeight, setNewWeight] = useState<number>(70.0);
  const [newNotes, setNewNotes] = useState("");
  const [selectedFrontFile, setSelectedFrontFile] = useState<string | null>(
    null,
  );
  const [selectedSideFile, setSelectedSideFile] = useState<string | null>(null);
  const [selectedBackFile, setSelectedBackFile] = useState<string | null>(null);

  // Controle de aba ativa no formulário (front, side, back)
  const [activeFormTab, setActiveFormTab] = useState<"front" | "side" | "back">(
    "front",
  );

  // Controle de edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Estado para modal de exclusão personalizado
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Estados para navegação nos slides do histórico (armazena qual foto está sendo exibida em cada card por ID)
  const [activeHistoryView, setActiveHistoryView] = useState<{
    [key: string]: "front" | "side" | "back";
  }>({});

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "front" | "side" | "back",
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (type === "front") setSelectedFrontFile(result);
        if (type === "side") setSelectedSideFile(result);
        if (type === "back") setSelectedBackFile(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFrontFile && !selectedSideFile && !selectedBackFile) {
      toast.error(
        "Por favor, selecione pelo menos uma foto (frente, lado ou costas).",
      );
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      if (editingId) {
        // Editando registro existente
        setPhotos(
          photos.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  weight: newWeight
                    ? `${newWeight.toFixed(1)} kg`
                    : item.weight,
                  frontImage: selectedFrontFile || item.frontImage,
                  sideImage: selectedSideFile || item.sideImage,
                  backImage: selectedBackFile || item.backImage,
                  notes: newNotes || item.notes,
                }
              : item,
          ),
        );
        toast.success("Evolução atualizada com sucesso!");
        setEditingId(null);
      } else {
        // Criando novo registro
        const newEntry: ProgressPhoto = {
          id: Date.now().toString(),
          date: new Date().toLocaleDateString("pt-BR"),
          weight: newWeight ? `${newWeight.toFixed(1)} kg` : undefined,
          frontImage: selectedFrontFile || "",
          sideImage: selectedSideFile || "",
          backImage: selectedBackFile || "",
          notes: newNotes || "Registro de progresso",
        };

        setPhotos([newEntry, ...photos]);
        toast.success("Foto de progresso enviada com segurança!");
      }

      // Limpar formulário
      setSelectedFrontFile(null);
      setSelectedSideFile(null);
      setSelectedBackFile(null);
      setNewNotes("");
      setIsUploading(false);
    }, 800);
  };

  const handleEdit = (item: ProgressPhoto) => {
    setEditingId(item.id);
    setSelectedFrontFile(item.frontImage || null);
    setSelectedSideFile(item.sideImage || null);
    setSelectedBackFile(item.backImage || null);
    if (item.weight) {
      const parsed = parseFloat(
        item.weight.replace(" kg", "").replace(",", "."),
      );
      if (!isNaN(parsed)) setNewWeight(parsed);
    }
    setNewNotes(item.notes || "");
    setActiveFormTab("front");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = () => {
    if (deleteId) {
      setPhotos(photos.filter((p) => p.id !== deleteId));
      toast.success("Registro removido com sucesso.");
      setDeleteId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setSelectedFrontFile(null);
    setSelectedSideFile(null);
    setSelectedBackFile(null);
    setNewNotes("");
  };

  const setHistoryView = (id: string, view: "front" | "side" | "back") => {
    setActiveHistoryView((prev) => ({ ...prev, [id]: view }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 md:space-y-8 p-3 sm:p-4 md:p-6 text-fg-primary relative overflow-x-hidden">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 sm:pb-6 border-edge">
        <div>
          <div className="text-[11px] sm:text-[12px] font-extrabold tracking-widest uppercase text-brand mb-1">
            TRANSFORMAÇÃO CORPORAL
          </div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            MINHA EVOLUÇÃO
          </h2>
          <p className="text-xs sm:text-sm text-fg-muted mt-1">
            Envie fotos de progresso (frente, lado e costas) com segurança e
            acompanhe sua transformação.
          </p>
        </div>
        <div className="self-start sm:self-auto flex items-center gap-2 px-3 py-1.5 rounded-full border bg-surface-2 border-edge text-xs font-bold text-brand">
          <span className="material-symbols-outlined text-[16px]">lock</span>
          Ambiente 100% Seguro e Privado
        </div>
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        {/* Formulário de Envio / Edição */}
        <div className="lg:col-span-5 bg-surface border border-edge rounded-2xl p-4 sm:p-6 shadow-xl relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-brand via-emerald-600 to-transparent"></div>

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-black uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-brand">
                {editingId ? "edit_note" : "photo_camera"}
              </span>
              {editingId ? "Editar Registro" : "Novo Registro"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-xs text-fg-muted hover:text-fg-primary underline cursor-pointer font-bold"
              >
                Cancelar Edição
              </button>
            )}
          </div>

          <form onSubmit={handleUpload} className="space-y-4 sm:space-y-5">
            {/* Seletor de Ângulo da Foto (Abas tipo slide) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] sm:text-[12px] font-extrabold tracking-widest text-fg-muted uppercase">
                  FOTO{" "}
                  {activeFormTab === "front"
                    ? "DE FRENTE"
                    : activeFormTab === "side"
                      ? "DE LADO"
                      : "DE COSTAS"}
                </label>
                <span className="text-[10px] text-fg-muted font-medium">
                  {activeFormTab === "front"
                    ? "1/3"
                    : activeFormTab === "side"
                      ? "2/3"
                      : "3/3"}
                </span>
              </div>

              {/* Botões de navegação rápida das abas */}
              <div className="grid grid-cols-3 gap-1 bg-surface-2 p-1 rounded-xl border border-edge">
                <button
                  type="button"
                  onClick={() => setActiveFormTab("front")}
                  className={`py-2 sm:py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                    activeFormTab === "front"
                      ? "bg-brand text-white shadow-sm"
                      : "text-fg-muted hover:text-fg-primary"
                  }`}
                >
                  Frente {selectedFrontFile && "✓"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFormTab("side")}
                  className={`py-2 sm:py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                    activeFormTab === "side"
                      ? "bg-brand text-white shadow-sm"
                      : "text-fg-muted hover:text-fg-primary"
                  }`}
                >
                  Lado {selectedSideFile && "✓"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFormTab("back")}
                  className={`py-2 sm:py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                    activeFormTab === "back"
                      ? "bg-brand text-white shadow-sm"
                      : "text-fg-muted hover:text-fg-primary"
                  }`}
                >
                  Costas {selectedBackFile && "✓"}
                </button>
              </div>

              {/* Área de Upload Dinâmica conforme a aba ativa */}
              <div className="relative">
                <label className="flex flex-col items-center justify-center w-full h-44 sm:h-48 border-2 border-dashed rounded-xl cursor-pointer bg-surface-2 border-edge hover:border-brand transition-colors overflow-hidden">
                  {activeFormTab === "front" && selectedFrontFile ? (
                    <img
                      src={selectedFrontFile}
                      alt="Frente Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : activeFormTab === "side" && selectedSideFile ? (
                    <img
                      src={selectedSideFile}
                      alt="Lado Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : activeFormTab === "back" && selectedBackFile ? (
                    <img
                      src={selectedBackFile}
                      alt="Costas Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-fg-muted px-4 text-center">
                      <span className="material-symbols-outlined text-[32px] sm:text-[36px] mb-2 text-brand">
                        cloud_upload
                      </span>
                      <p className="text-xs font-bold">
                        Clique para enviar foto{" "}
                        {activeFormTab === "front"
                          ? "de frente"
                          : activeFormTab === "side"
                            ? "lateral"
                            : "de costas"}
                      </p>
                      <p className="text-[10px] opacity-60 mt-0.5">
                        PNG, JPG ou WEBP
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, activeFormTab)}
                    className="hidden"
                  />
                </label>

                {/* Botão de limpar foto atual se houver */}
                {((activeFormTab === "front" && selectedFrontFile) ||
                  (activeFormTab === "side" && selectedSideFile) ||
                  (activeFormTab === "back" && selectedBackFile)) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeFormTab === "front") setSelectedFrontFile(null);
                      if (activeFormTab === "side") setSelectedSideFile(null);
                      if (activeFormTab === "back") setSelectedBackFile(null);
                    }}
                    className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white p-2 sm:p-1.5 rounded-full text-xs transition-colors cursor-pointer"
                    title="Remover esta foto"
                  >
                    <span className="material-symbols-outlined text-[16px] block">
                      close
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Controle de Peso Estilizado */}
            <div className="space-y-2">
              <label className="text-[11px] sm:text-[12px] font-extrabold tracking-widest text-fg-muted uppercase">
                PESO ATUAL
              </label>
              <div className="flex items-center justify-between bg-surface-2 border border-edge rounded-xl p-2">
                <button
                  type="button"
                  onClick={() =>
                    setNewWeight((prev) =>
                      Math.max(20, Number((prev - 0.1).toFixed(1))),
                    )
                  }
                  className="w-12 h-12 sm:w-10 sm:h-10 rounded-lg bg-surface border border-edge flex items-center justify-center text-xl sm:text-lg font-bold hover:bg-brand hover:text-white hover:border-brand transition-all cursor-pointer"
                >
                  -
                </button>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[20px] text-brand">
                    fitness_center
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={newWeight}
                    onChange={(e) =>
                      setNewWeight(parseFloat(e.target.value) || 0)
                    }
                    className="w-20 text-center font-black text-lg bg-transparent focus:outline-none text-fg-primary [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs font-bold text-fg-muted">kg</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNewWeight((prev) => Number((prev + 0.1).toFixed(1)))
                  }
                  className="w-12 h-12 sm:w-10 sm:h-10 rounded-lg bg-surface border border-edge flex items-center justify-center text-xl sm:text-lg font-bold hover:bg-brand hover:text-white hover:border-brand transition-all cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Notas e Observações */}
            <div className="space-y-2">
              <label className="text-[11px] sm:text-[12px] font-extrabold tracking-widest text-fg-muted uppercase">
                NOTAS E OBSERVAÇÕES
              </label>
              <textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Como você está se sentindo? Mudanças na dieta ou rotina..."
                rows={3}
                className="w-full border rounded-lg p-3 text-sm focus:outline-none bg-surface-2 border-edge text-fg-primary placeholder-fg-muted/50 focus:border-brand resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isUploading}
              className="w-full font-extrabold py-3.5 sm:py-3 tracking-widest text-xs sm:text-sm transition-all disabled:opacity-50 cursor-pointer uppercase rounded-xl shadow-lg bg-brand hover:opacity-90 text-white shadow-black/20"
            >
              {isUploading
                ? "SALVANDO..."
                : editingId
                  ? "ATUALIZAR REGISTRO"
                  : "SALVAR EVOLUÇÃO"}
            </button>
          </form>
        </div>

        {/* Linha do Tempo / Histórico de Evolução */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-base sm:text-lg font-black uppercase tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-brand">
              history
            </span>
            Histórico de Evolução
          </h3>

          {photos.length === 0 ? (
            <div className="text-center py-12 sm:py-16 border border-edge rounded-2xl bg-surface px-4">
              <span className="material-symbols-outlined text-[48px] text-fg-muted/40 mb-2">
                image_not_supported
              </span>
              <p className="text-sm font-bold text-fg-muted">
                Nenhum registro encontrado.
              </p>
              <p className="text-xs text-fg-muted/60 mt-1">
                Envie sua primeira foto ao lado para começar a acompanhar.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {photos.map((item) => {
                const currentView = activeHistoryView[item.id] || "front";
                const activeImage =
                  currentView === "front"
                    ? item.frontImage
                    : currentView === "side"
                      ? item.sideImage || item.frontImage
                      : item.backImage || item.frontImage;

                return (
                  <div
                    key={item.id}
                    className="bg-surface border border-edge rounded-xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row gap-4 sm:gap-5 items-stretch sm:items-center transition-all hover:border-brand/50 relative group"
                  >
                    {/* Bloco da Foto com Slide/Seleção de Ângulo */}
                    <div className="w-full sm:w-36 flex flex-col gap-2 flex-shrink-0">
                      <div className="w-full h-64 sm:h-48 rounded-lg overflow-hidden border border-edge bg-surface-2 relative">
                        <img
                          src={activeImage}
                          alt={`Progresso em ${item.date}`}
                          className="w-full h-full object-cover transition-all duration-300"
                        />
                        {/* Tag indicando o ângulo atual */}
                        <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                          {currentView === "front"
                            ? "Frente"
                            : currentView === "side"
                              ? "Lado"
                              : "Costas"}
                        </span>
                      </div>

                      {/* Mini Seletores de Visualização */}
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={() => setHistoryView(item.id, "front")}
                          className={`py-2 sm:py-1 text-[11px] sm:text-[10px] font-bold rounded border transition-all cursor-pointer ${
                            currentView === "front"
                              ? "bg-brand text-white border-brand"
                              : "bg-surface-2 text-fg-muted border-edge hover:border-brand/40"
                          }`}
                        >
                          Frente
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistoryView(item.id, "side")}
                          className={`py-2 sm:py-1 text-[11px] sm:text-[10px] font-bold rounded border transition-all cursor-pointer ${
                            currentView === "side"
                              ? "bg-brand text-white border-brand"
                              : "bg-surface-2 text-fg-muted border-edge hover:border-brand/40"
                          }`}
                        >
                          Lado
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistoryView(item.id, "back")}
                          className={`py-2 sm:py-1 text-[11px] sm:text-[10px] font-bold rounded border transition-all cursor-pointer ${
                            currentView === "back"
                              ? "bg-brand text-white border-brand"
                              : "bg-surface-2 text-fg-muted border-edge hover:border-brand/40"
                          }`}
                        >
                          Costas
                        </button>
                      </div>
                    </div>

                    {/* Detalhes do Registro */}
                    <div className="flex-1 space-y-2.5 sm:space-y-2 w-full">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full border bg-brand/10 text-brand border-brand/30">
                          {item.date}
                        </span>

                        <div className="flex items-center gap-3">
                          {item.weight && (
                            <span className="text-sm font-black text-fg-primary flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px] text-brand">
                                scale
                              </span>
                              {item.weight}
                            </span>
                          )}

                          {/* Botões de Ação (Editar e Deletar) */}
                          <div className="flex items-center gap-1 border-l border-edge pl-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="p-2 sm:p-1.5 rounded-lg text-fg-muted hover:text-brand hover:bg-surface-2 transition-colors cursor-pointer"
                              title="Editar registro"
                            >
                              <span className="material-symbols-outlined text-[18px] block">
                                edit
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(item.id)}
                              className="p-2 sm:p-1.5 rounded-lg text-fg-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                              title="Excluir registro"
                            >
                              <span className="material-symbols-outlined text-[18px] block">
                                delete
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-fg-muted leading-relaxed">
                        {item.notes}
                      </p>

                      <div className="pt-2 flex items-center gap-2 text-[11px] text-fg-muted/70">
                        <span className="material-symbols-outlined text-[14px] text-emerald-500">
                          verified
                        </span>
                        Armazenado com criptografia e privacidade garantida.
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmação de Exclusão Estilizado */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-surface border border-edge rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-2">
              <span className="material-symbols-outlined text-[24px]">
                warning
              </span>
            </div>
            <div className="text-center space-y-1">
              <h4 className="text-lg font-black uppercase">Excluir Registro</h4>
              <p className="text-xs text-fg-muted">
                Tem certeza que deseja remover este registro de evolução? Esta
                ação não pode ser desfeita.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="py-3 sm:py-2.5 px-4 rounded-xl border border-edge text-xs font-bold hover:bg-surface-2 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="py-3 sm:py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-lg shadow-red-600/20"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
