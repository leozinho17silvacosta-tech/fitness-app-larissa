import React, { useState, useEffect } from "react";
import api from "../services/api"; // Ajuste o caminho do import conforme a estrutura da sua pasta services
import { Edit3, Check, X, Target, Heart, Upload, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

// Função utilitária para comprimir a imagem antes de armazená-la no estado
const compressImage = (
  file: File,
  maxWidth = 400,
  quality = 0.7,
): Promise<string> => {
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
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

export default function StudentProfile() {
  const [profile, setProfile] = useState({
    name: "",
    nickname: "",
    bio: "",
    goal: "",
    hobbies: "",
    avatar_url: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);

  useEffect(() => {
    fetchProfile();

    setIsDarkMode(document.documentElement.classList.contains("dark"));

    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/auth/profile");
      setProfile({
        name: res.data.name || "",
        nickname: res.data.nickname || "",
        bio: res.data.bio || "",
        goal: res.data.goal || "Ganho de massa muscular",
        hobbies: res.data.hobbies || "",
        avatar_url: res.data.avatar_url || "",
      });
    } catch (err) {
      console.error("Erro ao buscar perfil:", err);
      toast.error("Erro ao carregar dados do perfil.");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        toast.loading("Otimizando imagem...", { id: "compressing" });
        const compressedBase64 = await compressImage(file, 400, 0.7);
        setProfile((prev) => ({
          ...prev,
          avatar_url: compressedBase64,
        }));
        toast.dismiss("compressing");
        toast.success("Foto pronta para envio!");
      } catch (error) {
        console.error("Erro ao comprimir imagem:", error);
        toast.dismiss("compressing");
        toast.error("Erro ao processar a imagem.");
      }
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((prev) => ({ ...prev, avatar_url: "" }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put("/api/auth/profile", profile);
      toast.success(res.data.message || "Atualizado com sucesso!");
      setIsEditing(false);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      toast.error("Erro ao salvar alterações.");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-fg-muted animate-pulse">
        Carregando perfil...
      </div>
    );
  }

  const hobbiesList = profile.hobbies
    ? profile.hobbies
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="max-w-2xl mx-auto px-2 sm:px-4 md:px-6 py-4 space-y-6">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Cartão Estilo Twitter/X */}
      <div className="bg-surface border border-edge rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm relative">
        {/* Banner Dinâmico baseado no Dark/Light Mode */}
        <div className="h-28 sm:h-36 bg-surface-2 relative overflow-hidden">
          <img
            src={isDarkMode ? "/bannerlari-dark.png" : "/bannerlari-light.png"}
            alt="Capa do Perfil"
            className="w-full h-full object-cover transition-opacity duration-300"
          />

          <div className="absolute inset-0 bg-black/20" />

          {/* Botão de Edição na Borda */}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-surface/90 hover:bg-surface text-fg-primary px-3 py-2 sm:p-2.5 rounded-full border border-edge backdrop-blur-md transition-all cursor-pointer shadow-md flex items-center gap-1.5 text-xs font-bold z-20"
          >
            {isEditing ? <X size={16} /> : <Edit3 size={16} />}
            <span className="inline">
              {isEditing ? "Cancelar" : "Editar Perfil"}
            </span>
          </button>
        </div>

        {/* Conteúdo Principal */}
        <div className="px-4 sm:px-6 pb-6 relative">
          {/* Avatar na Borda com Hover e Ações */}
          <div className="relative -mt-12 sm:-mt-14 mb-4 inline-block">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-surface bg-surface-2 shadow-lg flex items-center justify-center relative group cursor-pointer"
              onMouseEnter={() => setIsHoveringAvatar(true)}
              onMouseLeave={() => setIsHoveringAvatar(false)}
            >
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl sm:text-3xl font-black text-brand">
                  {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
                </span>
              )}

              {/* Overlay com Input File */}
              <label
                className={`absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white transition-opacity duration-200 cursor-pointer rounded-full overflow-hidden ${isHoveringAvatar ? "opacity-100" : "opacity-0"}`}
              >
                <Upload size={18} className="mb-0.5 text-brand" />
                <span className="text-[9px] sm:text-[10px] font-bold text-center px-1">
                  Alterar Foto
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>

              {/* Botão X para remover foto */}
              {profile.avatar_url && isHoveringAvatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  title="Remover foto"
                  className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full shadow-md z-30 transition-all cursor-pointer"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>

          {!isEditing ? (
            /* MODO VISUALIZAÇÃO */
            <div className="space-y-4">
              <div>
                {profile.nickname ? (
                  <div className="flex flex-col">
                    <h2 className="text-lg sm:text-xl font-black text-fg-primary leading-tight break-words">
                      {profile.nickname}
                    </h2>
                    <span className="text-xs font-semibold text-fg-muted break-words">
                      {profile.name}
                    </span>
                  </div>
                ) : (
                  <h2 className="text-lg sm:text-xl font-black text-fg-primary break-words">
                    {profile.name}
                  </h2>
                )}
              </div>

              <p className="text-xs sm:text-sm text-fg-primary leading-relaxed bg-surface-2/50 p-3.5 rounded-2xl border border-edge/50 break-words">
                {profile.bio || "Nenhuma biografia informada."}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {profile.goal && (
                  <div className="flex items-center gap-2.5 text-xs bg-surface-2 p-3 rounded-xl border border-edge">
                    <Target size={16} className="text-brand shrink-0" />
                    <div className="overflow-hidden">
                      <span className="text-fg-muted block text-[10px] uppercase font-bold">
                        Objetivo Principal
                      </span>
                      <span className="font-semibold text-fg-primary truncate block">
                        {profile.goal}
                      </span>
                    </div>
                  </div>
                )}

                {hobbiesList.length > 0 && (
                  <div className="flex items-start gap-2.5 text-xs bg-surface-2 p-3 rounded-xl border border-edge">
                    <Heart size={16} className="text-brand shrink-0 mt-0.5" />
                    <div className="w-full overflow-hidden">
                      <span className="text-fg-muted block text-[10px] uppercase font-bold">
                        Hobbies
                      </span>
                      <ul className="list-disc list-inside font-medium text-fg-primary space-y-0.5 mt-0.5 break-words">
                        {hobbiesList.map((hobby, index) => (
                          <li key={index} className="truncate">
                            {hobby}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* MODO EDIÇÃO */
            <form onSubmit={handleSave} className="space-y-4 pt-2">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-fg-muted mb-2">
                Editando Perfil
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Nome Real (Fixo do Login)
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    disabled
                    className="w-full p-3 bg-surface-2/50 border border-edge rounded-xl text-xs text-fg-muted cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Apelido em Destaque (Opcional)
                  </label>
                  <input
                    type="text"
                    value={profile.nickname}
                    onChange={(e) =>
                      setProfile({ ...profile, nickname: e.target.value })
                    }
                    placeholder="Ex: Leozin Fitness"
                    className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-fg-muted">
                  Sobre Mim / Bio (Obrigatório)
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                  className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none resize-none"
                  placeholder="Escreva algo sobre você..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Objetivo de Treino (Obrigatório)
                  </label>
                  <select
                    value={profile.goal}
                    onChange={(e) =>
                      setProfile({ ...profile, goal: e.target.value })
                    }
                    className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none"
                  >
                    <option value="Ganho de massa muscular">
                      Ganho de massa muscular
                    </option>
                    <option value="Emagrecimento">Emagrecimento</option>
                    <option value="Saúde e Estética">Saúde e Estética</option>
                    <option value="Condicionamento Físico">
                      Condicionamento Físico
                    </option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Hobbies (Opcional - separados por vírgula)
                  </label>
                  <input
                    type="text"
                    value={profile.hobbies}
                    onChange={(e) =>
                      setProfile({ ...profile, hobbies: e.target.value })
                    }
                    placeholder="Futebol, Corrida, Culinária"
                    className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="submit"
                  className="w-full sm:flex-1 bg-brand hover:opacity-90 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Check size={16} /> Salvar Alterações
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="w-full sm:w-auto px-4 py-3 bg-surface-2 hover:bg-surface border border-edge text-fg-primary font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
