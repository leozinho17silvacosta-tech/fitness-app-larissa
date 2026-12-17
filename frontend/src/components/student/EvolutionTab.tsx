import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import api from "../../services/api";
import {
  Camera,
  Lock,
  History,
  ImageOff,
  Scale,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
  Minus,
  Plus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  FileEdit,
  Check,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

interface ProgressPhoto {
  id: string;
  date: string;
  weight?: string;
  weightValue?: number;
  frontImage: string;
  sideImage?: string;
  backImage?: string;
  notes?: string;
}

type AngleType = "front" | "side" | "back";

const ANGLE_META: Record<
  AngleType,
  { label: string; shortLabel: string; stepIndex: string; uploadHint: string }
> = {
  front: {
    label: "Foto de Frente",
    shortLabel: "Frente",
    stepIndex: "1/3",
    uploadHint: "de frente",
  },
  side: {
    label: "Foto de Lado",
    shortLabel: "Lado",
    stepIndex: "2/3",
    uploadHint: "lateral",
  },
  back: {
    label: "Foto de Costas",
    shortLabel: "Costas",
    stepIndex: "3/3",
    uploadHint: "de costas",
  },
};

function compressImage(
  file: File,
  maxWidth = 640,
  quality = 0.72,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

export const MinhaEvolucao: React.FC = () => {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [newWeight, setNewWeight] = useState<number>(70.0);
  const [newNotes, setNewNotes] = useState("");
  const [selectedFrontFile, setSelectedFrontFile] = useState<string | null>(
    null,
  );
  const [selectedSideFile, setSelectedSideFile] = useState<string | null>(null);
  const [selectedBackFile, setSelectedBackFile] = useState<string | null>(null);

  const [activeFormTab, setActiveFormTab] = useState<AngleType>("front");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isFormModalAnimatedIn, setIsFormModalAnimatedIn] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [activeHistoryView, setActiveHistoryView] = useState<
    Record<string, AngleType>
  >({});

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  const storedUser = JSON.parse(
    localStorage.getItem("@FitnessApp:user") || "{}",
  );

  const fetchEvolutionLogs = useCallback(async () => {
    if (!storedUser?.id) {
      setLoadingList(false);
      return;
    }
    try {
      setLoadingList(true);
      const res = await api.get(`/api/evolution/${storedUser.id}`);
      setPhotos(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Erro ao buscar registros de evolução:", err);
      toast.error("Não foi possível carregar seu histórico de evolução.");
    } finally {
      setLoadingList(false);
    }
  }, [storedUser?.id]);

  useEffect(() => {
    fetchEvolutionLogs();
  }, [fetchEvolutionLogs]);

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

  const resetFormFields = () => {
    setEditingId(null);
    setSelectedFrontFile(null);
    setSelectedSideFile(null);
    setSelectedBackFile(null);
    setNewNotes("");
    setActiveFormTab("front");
  };

  const openCreateModal = () => {
    resetFormFields();
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    if (isUploading) return;
    setIsFormModalOpen(false);
    resetFormFields();
  };

  useEffect(() => {
    if (!isFormModalOpen && !deleteId) {
      setIsFormModalAnimatedIn(false);
      setIsDeleteModalOpen(false);
      return;
    }

    const raf = requestAnimationFrame(() => {
      if (isFormModalOpen) setIsFormModalAnimatedIn(true);
      if (deleteId) setIsDeleteModalOpen(true);
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (deleteId && !isDeleting) {
          setDeleteId(null);
        } else if (isFormModalOpen && !isUploading) {
          closeFormModal();
        }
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
  }, [isFormModalOpen, deleteId, isUploading, isDeleting]);

  const getAngleImage = (type: AngleType) => {
    if (type === "front") return selectedFrontFile;
    if (type === "side") return selectedSideFile;
    return selectedBackFile;
  };

  const setAngleImage = (type: AngleType, value: string | null) => {
    if (type === "front") setSelectedFrontFile(value);
    if (type === "side") setSelectedSideFile(value);
    if (type === "back") setSelectedBackFile(value);
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: AngleType,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast.loading("Otimizando foto...", { id: "evo-compress" });
      const compressed = await compressImage(file, 640, 0.72);
      setAngleImage(type, compressed);
      toast.dismiss("evo-compress");
      toast.success(`Foto (${ANGLE_META[type].shortLabel}) pronta!`);
    } catch (err) {
      console.error("Erro ao processar imagem:", err);
      toast.dismiss("evo-compress");
      toast.error("Não foi possível processar a imagem.");
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFrontFile && !selectedSideFile && !selectedBackFile) {
      toast.error(
        "Selecione pelo menos uma foto (frente, lado ou costas) para registrar.",
      );
      return;
    }

    setIsUploading(true);
    try {
      if (editingId) {
        const res = await api.put(`/api/evolution/${editingId}`, {
          weightValue: newWeight > 0 ? newWeight : null,
          frontImage: selectedFrontFile || "",
          sideImage: selectedSideFile || "",
          backImage: selectedBackFile || "",
          notes: newNotes.trim() || "Registro de progresso corporal.",
        });

        const updatedEntry: ProgressPhoto = res.data.entry;
        setPhotos((prev) =>
          prev.map((item) => (item.id === editingId ? updatedEntry : item)),
        );
        toast.success(res.data.message || "Registro atualizado!");
      } else {
        const res = await api.post("/api/evolution", {
          weightValue: newWeight > 0 ? newWeight : null,
          frontImage: selectedFrontFile || "",
          sideImage: selectedSideFile || "",
          backImage: selectedBackFile || "",
          notes: newNotes.trim() || "Registro de progresso corporal.",
        });

        const createdEntry: ProgressPhoto = res.data.entry;
        setPhotos((prev) => [createdEntry, ...prev]);
        toast.success(res.data.message || "Evolução salva no banco!");
      }

      setIsFormModalOpen(false);
      resetFormFields();
    } catch (err) {
      console.error("Erro ao salvar evolução:", err);
      toast.error("Não foi possível salvar o registro no servidor.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEdit = (item: ProgressPhoto) => {
    setEditingId(item.id);
    setSelectedFrontFile(item.frontImage || null);
    setSelectedSideFile(item.sideImage || null);
    setSelectedBackFile(item.backImage || null);

    if (typeof item.weightValue === "number") {
      setNewWeight(item.weightValue);
    } else if (item.weight) {
      const parsed = parseFloat(
        item.weight.replace(" kg", "").replace(",", "."),
      );
      if (!Number.isNaN(parsed)) setNewWeight(parsed);
    }

    setNewNotes(item.notes || "");
    setActiveFormTab("front");
    setIsFormModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId || isDeleting) return;

    setIsDeleting(true);
    try {
      await api.delete(`/api/evolution/${deleteId}`);
      setPhotos((prev) => prev.filter((p) => p.id !== deleteId));
      toast.success("Registro removido com sucesso.");
      setDeleteId(null);
    } catch (err) {
      console.error("Erro ao excluir registro:", err);
      toast.error("Não foi possível excluir o registro.");
    } finally {
      setIsDeleting(false);
    }
  };

  const setHistoryView = (id: string, view: AngleType) => {
    setActiveHistoryView((prev) => ({ ...prev, [id]: view }));
  };

  const panelShellStyle = {
    background: isDarkMode
      ? "linear-gradient(155deg, #1b2a20 0%, #101913 52%, #070908 100%)"
      : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 52%, #f7fcfa 100%)",
  };

  const labelClass = `block font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] ${
    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
  }`;

  const latestWeight = photos[0]?.weightValue;
  const oldestWeight =
    photos.length > 1 ? photos[photos.length - 1]?.weightValue : undefined;
  const weightDelta =
    typeof latestWeight === "number" && typeof oldestWeight === "number"
      ? Number((latestWeight - oldestWeight).toFixed(1))
      : null;

  const activeFormImage = getAngleImage(activeFormTab);
  const activeMeta = ANGLE_META[activeFormTab];

  const formModal =
    isFormModalOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={closeFormModal}
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 transition-opacity duration-200 ${
              isFormModalAnimatedIn
                ? "bg-black/70 backdrop-blur-md opacity-100"
                : "bg-black/0 opacity-0 pointer-events-none"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={panelShellStyle}
              className={`relative w-full max-w-lg rounded-2xl sm:rounded-3xl border backdrop-blur-2xl overflow-hidden max-h-[90vh] flex flex-col transition-all duration-200 ${
                isFormModalAnimatedIn
                  ? "scale-100 translate-y-0 opacity-100"
                  : "scale-95 translate-y-2 opacity-0"
              } ${
                isDarkMode
                  ? "border-emerald-500/45 shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
                  : "border-emerald-400/85 shadow-[0_20px_50px_rgba(16,185,129,0.22)]"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

              <div
                className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b shrink-0 ${
                  isDarkMode ? "border-emerald-900/75" : "border-emerald-200/90"
                }`}
              >
                <h3
                  className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] flex items-center gap-2 ${
                    isDarkMode ? "text-white" : "text-[#0a1912]"
                  }`}
                >
                  {editingId ? (
                    <FileEdit
                      size={17}
                      className={
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }
                    />
                  ) : (
                    <Camera
                      size={17}
                      className={
                        isDarkMode ? "text-emerald-300" : "text-emerald-700"
                      }
                    />
                  )}
                  <span>
                    {editingId ? "Editar Registro" : "Criar Novo Registro"}
                  </span>
                </h3>

                <button
                  type="button"
                  onClick={closeFormModal}
                  aria-label="Fechar modal"
                  className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                    isDarkMode
                      ? "bg-black/50 border-emerald-900/70 text-zinc-300 hover:text-white hover:border-emerald-400"
                      : "bg-white/85 border-emerald-200 text-[#3a5246] hover:text-[#0a1912] hover:border-emerald-600"
                  }`}
                >
                  <X size={16} />
                </button>
              </div>

              <form
                onSubmit={handleUpload}
                className="p-4 sm:p-6 overflow-y-auto space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className={labelClass}>{activeMeta.label}</span>
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/80 text-emerald-300"
                          : "bg-white/90 border-emerald-300 text-emerald-800"
                      }`}
                    >
                      {activeMeta.stepIndex}
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-3 gap-1.5 p-1 rounded-xl border ${
                      isDarkMode
                        ? "bg-black/50 border-emerald-900/80"
                        : "bg-white/80 border-emerald-200/90"
                    }`}
                  >
                    {(["front", "side", "back"] as AngleType[]).map((angle) => {
                      const isActive = activeFormTab === angle;
                      const hasPhoto = Boolean(getAngleImage(angle));
                      return (
                        <button
                          key={angle}
                          type="button"
                          onClick={() => setActiveFormTab(angle)}
                          className={`py-2 px-2 rounded-lg font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                            isActive
                              ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-[0_0_14px_rgba(16,185,129,0.28)]"
                              : isDarkMode
                                ? "text-zinc-300 hover:text-white hover:bg-emerald-950/50"
                                : "text-[#24382f] hover:text-[#0a1912] hover:bg-emerald-50"
                          }`}
                        >
                          <span>{ANGLE_META[angle].shortLabel}</span>
                          {hasPhoto && <Check size={12} strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <label
                      className={`flex flex-col items-center justify-center w-full h-44 sm:h-48 rounded-2xl border-2 border-dashed cursor-pointer overflow-hidden transition-all ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/80 hover:border-emerald-400"
                          : "bg-white/85 border-emerald-300/90 hover:border-emerald-600"
                      }`}
                    >
                      {activeFormImage ? (
                        <img
                          src={activeFormImage}
                          alt={`Preview ${activeMeta.shortLabel}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center px-4 text-center">
                          <div
                            className={`p-3 rounded-2xl border mb-2 ${
                              isDarkMode
                                ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                                : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                            }`}
                          >
                            <Camera size={22} />
                          </div>
                          <p
                            className={`text-xs font-bold ${
                              isDarkMode ? "text-white" : "text-[#0a1912]"
                            }`}
                          >
                            Enviar foto {activeMeta.uploadHint}
                          </p>
                          <p
                            className={`text-[10px] font-mono mt-1 ${
                              isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                            }`}
                          >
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

                    {activeFormImage && (
                      <button
                        type="button"
                        onClick={() => setAngleImage(activeFormTab, null)}
                        title="Remover esta foto"
                        aria-label="Remover foto selecionada"
                        className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-black/75 hover:bg-rose-600 text-white border border-white/15 transition-colors cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Peso Atual (kg)</label>
                  <div
                    className={`flex items-center justify-between gap-2 rounded-xl border px-2 py-1.5 ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/80"
                        : "bg-white/90 border-emerald-300/90"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setNewWeight((prev) =>
                          Math.max(20, Number((prev - 0.1).toFixed(1))),
                        )
                      }
                      aria-label="Diminuir peso"
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                        isDarkMode
                          ? "bg-emerald-950/70 border-emerald-800/70 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400/60"
                          : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 hover:border-emerald-500"
                      }`}
                    >
                      <Minus size={14} />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <Scale
                        size={16}
                        className={
                          isDarkMode ? "text-emerald-300" : "text-emerald-700"
                        }
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={newWeight}
                        onChange={(e) =>
                          setNewWeight(parseFloat(e.target.value) || 0)
                        }
                        className={`w-20 text-center font-mono text-sm sm:text-base font-extrabold bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                          isDarkMode ? "text-white" : "text-[#0a1912]"
                        }`}
                      />
                      <span
                        className={`text-xs font-mono font-bold ${
                          isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                        }`}
                      >
                        kg
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setNewWeight((prev) => Number((prev + 0.1).toFixed(1)))
                      }
                      aria-label="Aumentar peso"
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                        isDarkMode
                          ? "bg-emerald-950/70 border-emerald-800/70 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400/60"
                          : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100 hover:border-emerald-500"
                      }`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Notas e Observações</label>
                  <textarea
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Como foi a semana? Ajustes na dieta, treino ou recuperação..."
                    rows={3}
                    className={`w-full rounded-xl border p-3 text-xs sm:text-sm font-mono transition-all focus:outline-none resize-none ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/80 text-white placeholder-zinc-500 focus:border-emerald-400"
                        : "bg-white/90 border-emerald-300/90 text-[#0a1912] placeholder-[#5a7367] focus:border-emerald-600"
                    }`}
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={closeFormModal}
                    className={`px-4 py-3 rounded-xl border font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/80 text-zinc-200 hover:border-emerald-500/60"
                        : "bg-white/90 border-emerald-300 text-[#0a1912] hover:border-emerald-600"
                    }`}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={isUploading}
                    className="sm:flex-1 py-3 px-4 rounded-xl font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_22px_rgba(16,185,129,0.28)] transition-all disabled:opacity-50 cursor-pointer active:scale-[0.99]"
                  >
                    {isUploading
                      ? "Salvando..."
                      : editingId
                        ? "Atualizar Registro"
                        : "Salvar Evolução"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )
      : null;

  const deleteModal =
    deleteId && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={() => !isDeleting && setDeleteId(null)}
            className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-opacity duration-200 ${
              isDeleteModalOpen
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
                isDeleteModalOpen
                  ? "scale-100 translate-y-0 opacity-100"
                  : "scale-95 translate-y-2 opacity-0"
              }`}
            >
              <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteId(null)}
                aria-label="Fechar modal"
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-black/50 border border-rose-900/60 text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <X size={16} />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-rose-400 shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-rose-400 block">
                    Confirmar Remoção
                  </span>
                  <h4 className="font-['Orbitron',sans-serif] text-sm sm:text-base font-extrabold uppercase tracking-[0.04em] text-white mt-0.5">
                    Excluir Registro?
                  </h4>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 mt-4 leading-relaxed">
                Tem certeza que deseja excluir este registro de evolução? Essa
                ação não poderá ser desfeita.
              </p>

              <div className="mt-5 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2.5 rounded-xl bg-black/55 border border-zinc-700 text-zinc-200 hover:text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={confirmDelete}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(244,63,94,0.3)] transition-all cursor-pointer disabled:opacity-60"
                >
                  <Trash2 size={14} />
                  <span>{isDeleting ? "Excluindo..." : "Sim, Excluir"}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 px-0.5 sm:px-0 overflow-x-clip">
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
              <Camera size={22} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-['Orbitron',sans-serif] text-[10px] font-bold uppercase tracking-[0.16em] ${
                    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
                  }`}
                >
                  Transformação Corporal
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[9px] font-bold uppercase ${
                    isDarkMode
                      ? "bg-black/45 border-emerald-500/35 text-emerald-300"
                      : "bg-white/90 border-emerald-400/80 text-emerald-800"
                  }`}
                >
                  <Lock size={10} />
                  <span>Privado</span>
                </span>
              </div>

              <h2
                className={`font-['Orbitron',sans-serif] text-lg sm:text-2xl font-extrabold uppercase tracking-[0.04em] mt-0.5 leading-snug ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                Minha{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-700 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
                  Evolução
                </span>
              </h2>
              <p
                className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                  isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
                }`}
              >
                Acompanhe suas fotos de frente, lado e costas e a evolução do
                seu peso.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-['Orbitron',sans-serif] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_22px_rgba(16,185,129,0.3)] transition-all cursor-pointer shrink-0 active:scale-[0.98]"
          >
            <Plus size={15} />
            <span>Criar Novo Registro</span>
          </button>
        </div>

        {photos.length > 0 && (
          <div
            className={`relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t ${
              isDarkMode ? "border-emerald-900/70" : "border-emerald-200/90"
            }`}
          >
            <div
              className={`p-3 rounded-xl border ${
                isDarkMode
                  ? "bg-black/40 border-emerald-900/70"
                  : "bg-white/80 border-emerald-200/90"
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">
                Registros
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-extrabold ${
                  isDarkMode ? "text-white" : "text-[#0a1912]"
                }`}
              >
                {photos.length}
              </span>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                isDarkMode
                  ? "bg-black/40 border-emerald-900/70"
                  : "bg-white/80 border-emerald-200/90"
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">
                Último Peso
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-extrabold ${
                  isDarkMode ? "text-emerald-300" : "text-emerald-700"
                }`}
              >
                {photos[0]?.weight || "--"}
              </span>
            </div>

            {weightDelta !== null && (
              <div
                className={`col-span-2 sm:col-span-1 p-3 rounded-xl border ${
                  isDarkMode
                    ? "bg-black/40 border-emerald-900/70"
                    : "bg-white/80 border-emerald-200/90"
                }`}
              >
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block">
                  Variação Total
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-base sm:text-lg font-extrabold ${
                    weightDelta < 0
                      ? "text-emerald-400"
                      : weightDelta > 0
                        ? "text-teal-300"
                        : isDarkMode
                          ? "text-zinc-200"
                          : "text-[#0a1912]"
                  }`}
                >
                  {weightDelta < 0 && <TrendingDown size={16} />}
                  {weightDelta > 0 && <TrendingUp size={16} />}
                  {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3
            className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-extrabold uppercase tracking-[0.08em] flex items-center gap-2 ${
              isDarkMode ? "text-white" : "text-[#0a1912]"
            }`}
          >
            <History
              size={17}
              className={isDarkMode ? "text-emerald-300" : "text-emerald-700"}
            />
            <span>Histórico de Evolução</span>
          </h3>
          <span
            className={`font-mono text-xs font-bold ${
              isDarkMode ? "text-emerald-300" : "text-emerald-800"
            }`}
          >
            {photos.length} {photos.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        {loadingList ? (
          <div
            style={panelShellStyle}
            className={`flex flex-col items-center justify-center gap-3 py-14 px-6 rounded-2xl sm:rounded-3xl border backdrop-blur-xl ${
              isDarkMode
                ? "border-emerald-900/80 text-zinc-300"
                : "border-emerald-300/90 text-[#3a5246]"
            }`}
          >
            <Loader2
              size={26}
              className={`animate-spin ${
                isDarkMode ? "text-emerald-400" : "text-emerald-700"
              }`}
            />
            <span className="font-['Orbitron',sans-serif] text-xs uppercase tracking-widest">
              Carregando evolução...
            </span>
          </div>
        ) : photos.length === 0 ? (
          <div
            style={panelShellStyle}
            className={`text-center py-14 px-6 rounded-2xl sm:rounded-3xl border border-dashed backdrop-blur-xl ${
              isDarkMode
                ? "border-emerald-900/80 text-zinc-300"
                : "border-emerald-300/90 text-[#3a5246]"
            }`}
          >
            <ImageOff
              size={36}
              className={`mx-auto mb-3 ${
                isDarkMode ? "text-emerald-400/70" : "text-emerald-700/70"
              }`}
            />
            <p className="font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-wider">
              Nenhum registro de evolução ainda
            </p>
            <p className="text-xs mt-1.5 opacity-80">
              Clique em &ldquo;Criar Novo Registro&rdquo; para adicionar sua
              primeira foto de progresso.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {photos.map((item) => {
              const currentView: AngleType =
                activeHistoryView[item.id] || "front";
              const activeImage =
                currentView === "front"
                  ? item.frontImage
                  : currentView === "side"
                    ? item.sideImage || item.frontImage
                    : item.backImage || item.frontImage;

              return (
                <div
                  key={item.id}
                  style={panelShellStyle}
                  className={`relative rounded-2xl sm:rounded-3xl border p-4 sm:p-5 backdrop-blur-xl overflow-hidden transition-all duration-300 ${
                    isDarkMode
                      ? "border-emerald-900/75 hover:border-emerald-400/50 shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
                      : "border-emerald-300/85 hover:border-emerald-500/75 shadow-[0_10px_26px_rgba(16,185,129,0.12)]"
                  }`}
                >
                  <div className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/65 to-transparent" />

                  <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-start">
                    <div className="w-full sm:w-32 flex flex-col gap-2 shrink-0">
                      <div
                        className={`w-full h-52 sm:h-40 rounded-2xl overflow-hidden border relative ${
                          isDarkMode
                            ? "bg-black/50 border-emerald-900/80"
                            : "bg-white/90 border-emerald-200"
                        }`}
                      >
                        {activeImage ? (
                          <img
                            src={activeImage}
                            alt={`Evolução em ${item.date}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400">
                            <ImageOff size={24} />
                          </div>
                        )}

                        <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-emerald-300 border border-emerald-400/30 text-[9px] font-['Orbitron',sans-serif] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                          {ANGLE_META[currentView].shortLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1">
                        {(["front", "side", "back"] as AngleType[]).map(
                          (angle) => {
                            const selected = currentView === angle;
                            return (
                              <button
                                key={angle}
                                type="button"
                                onClick={() => setHistoryView(item.id, angle)}
                                className={`py-1.5 text-[9px] font-['Orbitron',sans-serif] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                                  selected
                                    ? "bg-emerald-600 text-white border-emerald-400"
                                    : isDarkMode
                                      ? "bg-black/45 text-zinc-300 border-emerald-900/75 hover:border-emerald-400/50"
                                      : "bg-white/85 text-[#24382f] border-emerald-200 hover:border-emerald-500"
                                }`}
                              >
                                {ANGLE_META[angle].shortLabel}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-bold px-3 py-1 rounded-full border ${
                            isDarkMode
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                              : "bg-emerald-500/15 text-emerald-800 border-emerald-500/35"
                          }`}
                        >
                          {item.date}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {item.weight && (
                            <span
                              className={`inline-flex items-center gap-1 font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl border ${
                                isDarkMode
                                  ? "bg-black/45 border-emerald-900/80 text-white"
                                  : "bg-white/90 border-emerald-200 text-[#0a1912]"
                              }`}
                            >
                              <Scale
                                size={13}
                                className={
                                  isDarkMode
                                    ? "text-emerald-300"
                                    : "text-emerald-700"
                                }
                              />
                              {item.weight}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Editar registro"
                            aria-label="Editar registro"
                            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                              isDarkMode
                                ? "bg-black/45 border-emerald-900/75 text-zinc-300 hover:text-emerald-300 hover:border-emerald-400"
                                : "bg-white/90 border-emerald-200 text-[#3a5246] hover:text-emerald-800 hover:border-emerald-600"
                            }`}
                          >
                            <Edit3 size={13} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteId(item.id)}
                            title="Excluir registro"
                            aria-label="Excluir registro"
                            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                              isDarkMode
                                ? "bg-black/45 border-emerald-900/75 text-zinc-300 hover:text-rose-400 hover:border-rose-500/60"
                                : "bg-white/90 border-emerald-200 text-[#3a5246] hover:text-rose-600 hover:border-rose-400"
                            }`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <div
                        className={`p-3 rounded-xl border text-xs leading-relaxed break-words ${
                          isDarkMode
                            ? "bg-black/40 border-emerald-950/90 text-zinc-200"
                            : "bg-white/85 border-emerald-200/80 text-[#1d3128]"
                        }`}
                      >
                        {item.notes}
                      </div>

                      <div
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono ${
                          isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                        }`}
                      >
                        <ShieldCheck
                          size={14}
                          className={
                            isDarkMode ? "text-emerald-400" : "text-emerald-700"
                          }
                        />
                        <span>Salvo no banco com segurança</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {formModal}
      {deleteModal}
    </div>
  );
};
