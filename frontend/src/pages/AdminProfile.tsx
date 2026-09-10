import { useState, useEffect } from "react";
import api from "../services/api";
import { Edit3, Check, X, Shield, Award, Upload, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    nickname: "",
    bio: "",
    role_title: "",
    specialties: "",
    avatar_url: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);

  const token = localStorage.getItem("@FitnessApp:token");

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
      const res = await api.get("/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile({
        name: res.data.name || "",
        nickname: res.data.nickname || "",
        bio: res.data.bio || "",
        role_title: res.data.role_title || "Administrador Master",
        specialties: res.data.specialties || "",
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
    if (!file) return;

    const formData = new FormData();
    formData.append("media", file);

    const uploadToast = toast.loading("Enviando foto...");
    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const mediaUrl = response.data.url;
      setProfile((prev) => ({
        ...prev,
        avatar_url: mediaUrl,
      }));
      toast.dismiss(uploadToast);
      toast.success("Foto enviada com sucesso!");
    } catch (err) {
      console.error("Erro ao enviar imagem:", err);
      toast.dismiss(uploadToast);
      toast.error("Não foi possível enviar a imagem.");
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((prev) => ({ ...prev, avatar_url: "" }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put("/api/auth/profile", profile, {
        headers: { Authorization: `Bearer ${token}` },
      });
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

  const specialtiesList = profile.specialties
    ? profile.specialties
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="max-w-2xl mx-auto p-3 sm:p-4 md:p-6 space-y-6 w-full overflow-x-hidden">
      <Toaster position="top-right" reverseOrder={false} />

      {/* Cartão Estilo Twitter/X */}
      <div className="bg-surface border border-edge rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm relative">
        {/* Banner Dinâmico baseado no Dark/Light Mode */}
        <div className="h-32 sm:h-36 bg-surface-2 relative overflow-hidden">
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
            <span className="inline sm:inline">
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
                  {profile.name ? profile.name.charAt(0).toUpperCase() : "A"}
                </span>
              )}

              {/* Overlay com Input File */}
              <label
                className={`absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white transition-opacity duration-200 cursor-pointer rounded-full overflow-hidden ${
                  isHoveringAvatar ? "opacity-100" : "opacity-0"
                }`}
              >
                <Upload size={18} className="mb-1 text-brand" />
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
                  className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full shadow-md z-30 transition-all cursor-pointer"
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

              <p className="text-xs sm:text-sm text-fg-primary leading-relaxed bg-surface-2/50 p-3 sm:p-3.5 rounded-2xl border border-edge/50 break-words">
                {profile.bio || "Nenhuma biografia informada."}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {profile.role_title && (
                  <div className="flex items-center gap-2.5 text-xs bg-surface-2 p-3 rounded-xl border border-edge">
                    <Shield size={16} className="text-brand shrink-0" />
                    <div className="min-w-0">
                      <span className="text-fg-muted block text-[10px] uppercase font-bold">
                        Cargo / Função
                      </span>
                      <span className="font-semibold text-fg-primary truncate block">
                        {profile.role_title}
                      </span>
                    </div>
                  </div>
                )}

                {specialtiesList.length > 0 && (
                  <div className="flex items-start gap-2.5 text-xs bg-surface-2 p-3 rounded-xl border border-edge">
                    <Award size={16} className="text-brand shrink-0 mt-0.5" />
                    <div className="min-w-0 w-full">
                      <span className="text-fg-muted block text-[10px] uppercase font-bold">
                        Especialidades
                      </span>
                      <ul className="list-disc list-inside font-medium text-fg-primary space-y-0.5 mt-0.5 break-words">
                        {specialtiesList.map((specialty, index) => (
                          <li key={index}>{specialty}</li>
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
                Editando Perfil de Administrador
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                    placeholder="Ex: Coach Master"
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
                  placeholder="Escreva algo sobre sua trajetória..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Cargo / Função (Obrigatório)
                  </label>
                  <select
                    value={profile.role_title}
                    onChange={(e) =>
                      setProfile({ ...profile, role_title: e.target.value })
                    }
                    className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none"
                  >
                    <option value="Administrador Master">
                      Administrador Master
                    </option>
                    <option value="Personal Trainer Senior">
                      Personal Trainer Senior
                    </option>
                    <option value="Gestor de Performance">
                      Gestor de Performance
                    </option>
                    <option value="Coordenador Técnico">
                      Coordenador Técnico
                    </option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-fg-muted">
                    Especialidades (Opcional - separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={profile.specialties}
                    onChange={(e) =>
                      setProfile({ ...profile, specialties: e.target.value })
                    }
                    placeholder="Musculação, Nutrição, Biomecânica"
                    className="w-full p-3 bg-surface-2 border border-edge rounded-xl text-xs text-fg-primary focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-brand hover:opacity-90 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2 order-1 sm:order-none"
                >
                  <Check size={16} /> Salvar Alterações
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-3 bg-surface-2 hover:bg-surface border border-edge text-fg-primary font-bold rounded-xl text-xs transition-all cursor-pointer order-2 sm:order-none"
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
