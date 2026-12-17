import React, { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import {
  Edit3,
  Check,
  X,
  Shield,
  Award,
  Upload,
  Trash2,
  Loader2,
  ShieldCheck,
  AtSign,
  Briefcase,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    nickname: "",
    bio: "",
    role_title: "Administrador Master",
    specialties: "",
    avatar_url: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  const token =
    localStorage.getItem("token") || localStorage.getItem("@FitnessApp:token");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/auth/profile", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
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
  }, [token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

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

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("media", file);

    const uploadToast = toast.loading("Enviando foto...");
    try {
      const response = await api.post("/api/upload", formData, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
    } finally {
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((prev) => ({ ...prev, avatar_url: "" }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const res = await api.put("/api/auth/profile", profile, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      toast.success(res.data.message || "Atualizado com sucesso!");
      setIsEditing(false);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      toast.error("Erro ao salvar alterações.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-2 sm:px-4 py-12 flex flex-col items-center justify-center gap-3">
        <Loader2
          className={`w-7 h-7 animate-spin ${
            isDarkMode ? "text-emerald-400" : "text-emerald-700"
          }`}
        />
        <span
          className={`font-['Orbitron',sans-serif] text-xs uppercase tracking-[0.18em] ${
            isDarkMode ? "text-zinc-300" : "text-[#3a5246]"
          }`}
        >
          Carregando perfil...
        </span>
      </div>
    );
  }

  const specialtiesList = profile.specialties
    ? profile.specialties
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const fieldBaseClass = `w-full border rounded-xl py-2.5 sm:py-3 px-3.5 text-sm transition-all duration-300 focus:outline-none backdrop-blur-sm ${
    isDarkMode
      ? "bg-black/55 text-white placeholder-zinc-500 border-emerald-900/80 focus:border-emerald-400 focus:shadow-[0_0_20px_rgba(74,222,128,0.18)]"
      : "bg-white/90 text-[#0a1912] placeholder-zinc-400 border-emerald-300/90 focus:border-emerald-600 focus:shadow-[0_0_18px_rgba(16,185,129,0.16)]"
  }`;

  const labelBaseClass = `flex items-center gap-1.5 text-[10px] sm:text-[11px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.12em] ${
    isDarkMode ? "text-emerald-300/90" : "text-emerald-800"
  }`;

  return (
    <div className="max-w-3xl mx-auto px-1 sm:px-2 py-2 sm:py-4 space-y-5">
      <div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHoveringCard(true)}
        onMouseLeave={() => setIsHoveringCard(false)}
        className={`group relative rounded-2xl sm:rounded-3xl p-[1px] transition-all duration-500 ${
          isDarkMode
            ? "bg-gradient-to-b from-emerald-500/45 via-[#1f2e24]/80 to-black shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
            : "bg-gradient-to-b from-emerald-400/70 via-emerald-200 to-white shadow-[0_18px_45px_rgba(16,185,129,0.16)]"
        }`}
      >
        <div
          style={{
            background: isDarkMode
              ? "linear-gradient(155deg, #1b2a20 0%, #101913 48%, #070908 100%)"
              : "linear-gradient(155deg, #d1fae5 0%, #ecfdf5 48%, #f7fcfa 100%)",
          }}
          className="relative rounded-[15px] sm:rounded-[23px] overflow-hidden backdrop-blur-2xl"
        >
          {/* Spotlight */}
          <div
            className="pointer-events-none absolute -inset-px rounded-[15px] sm:rounded-[23px] transition-opacity duration-300 z-10"
            style={{
              opacity: isHoveringCard ? 1 : 0,
              background: isDarkMode
                ? `radial-gradient(480px circle at ${mousePos.x}px ${mousePos.y}px, rgba(74, 222, 128, 0.12), transparent 48%)`
                : `radial-gradient(480px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.16), transparent 48%)`,
            }}
          />

          {/* Linha de Energia Superior */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-20" />

          {/* Banner Dinâmico */}
          <div className="h-32 sm:h-44 relative overflow-hidden">
            <img
              src={
                isDarkMode ? "/bannerlari-dark.png" : "/bannerlari-light.png"
              }
              alt="Capa do Perfil"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            <div
              className={`absolute inset-0 ${
                isDarkMode
                  ? "bg-gradient-to-t from-[#131d16] via-black/25 to-black/20"
                  : "bg-gradient-to-t from-[#d9f7e8] via-black/15 to-transparent"
              }`}
            />

            {/* Badge de Administração */}
            <div
              className={`absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md z-20 ${
                isDarkMode
                  ? "bg-black/55 border-emerald-400/35 text-emerald-300"
                  : "bg-white/85 border-emerald-500/40 text-emerald-800"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
                Administração
              </span>
            </div>

            {/* Botão Editar / Cancelar */}
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className={`absolute top-3 right-3 sm:top-4 sm:right-4 px-3.5 py-2 rounded-xl border backdrop-blur-md transition-all duration-300 cursor-pointer shadow-lg flex items-center gap-1.5 font-['Orbitron',sans-serif] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider z-20 active:scale-95 ${
                isEditing
                  ? "bg-rose-600/90 hover:bg-rose-500 border-rose-400/60 text-white"
                  : isDarkMode
                    ? "bg-black/65 hover:bg-emerald-950/90 border-emerald-400/40 text-emerald-200 hover:border-emerald-300"
                    : "bg-white/90 hover:bg-emerald-600 border-emerald-400/60 text-emerald-900 hover:text-white"
              }`}
            >
              {isEditing ? <X size={14} /> : <Edit3 size={14} />}
              <span>{isEditing ? "Cancelar" : "Editar Perfil"}</span>
            </button>
          </div>

          {/* Conteúdo Principal */}
          <div className="px-4 sm:px-7 pb-6 sm:pb-8 relative z-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-12 sm:-mt-16 mb-5">
              <div className="relative inline-block w-fit">
                <div
                  className={`absolute -inset-1 rounded-full blur-[3px] transition-opacity duration-300 ${
                    isDarkMode
                      ? "bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-300 opacity-80"
                      : "bg-gradient-to-tr from-emerald-600 via-teal-400 to-emerald-500 opacity-75"
                  }`}
                />

                <div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 shadow-xl flex items-center justify-center group/avatar cursor-pointer ${
                    isDarkMode
                      ? "border-[#121a15] bg-[#1c2821]"
                      : "border-[#ecfdf5] bg-[#d6e9e0]"
                  }`}
                  onMouseEnter={() => setIsHoveringAvatar(true)}
                  onMouseLeave={() => setIsHoveringAvatar(false)}
                >
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt="Avatar"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover/avatar:scale-105"
                    />
                  ) : (
                    <span
                      className={`font-['Orbitron',sans-serif] text-3xl sm:text-4xl font-black ${
                        isDarkMode ? "text-emerald-300" : "text-emerald-800"
                      }`}
                    >
                      {profile.name
                        ? profile.name.charAt(0).toUpperCase()
                        : "A"}
                    </span>
                  )}

                  <label
                    className={`absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center text-white transition-opacity duration-200 cursor-pointer rounded-full ${
                      isHoveringAvatar ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <Upload size={18} className="mb-1 text-emerald-400" />
                    <span className="text-[9px] font-['Orbitron',sans-serif] font-bold uppercase tracking-wider text-center px-2 leading-tight">
                      Alterar Foto
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {profile.avatar_url && isHoveringAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    title="Remover foto"
                    className="absolute top-0 right-0 bg-rose-600 hover:bg-rose-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white/80 z-30 transition-all cursor-pointer active:scale-90"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              {!isEditing && profile.role_title && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider self-start sm:self-end ${
                    isDarkMode
                      ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                      : "bg-emerald-50 border-emerald-300 text-emerald-800"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{profile.role_title}</span>
                </span>
              )}
            </div>

            {!isEditing ? (
              /* MODO VISUALIZAÇÃO */
              <div className="space-y-5">
                <div className="space-y-1">
                  {profile.nickname ? (
                    <>
                      <h2
                        className={`font-['Orbitron',sans-serif] text-xl sm:text-2xl font-extrabold uppercase tracking-[0.04em] leading-tight break-words ${
                          isDarkMode
                            ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                            : "text-[#0a1912]"
                        }`}
                      >
                        {profile.nickname}
                      </h2>
                      <p
                        className={`inline-flex items-center gap-1 text-xs sm:text-sm font-medium break-words ${
                          isDarkMode
                            ? "text-emerald-300/90"
                            : "text-emerald-800"
                        }`}
                      >
                        <AtSign className="w-3.5 h-3.5" />
                        <span>{profile.name}</span>
                      </p>
                    </>
                  ) : (
                    <h2
                      className={`font-['Orbitron',sans-serif] text-xl sm:text-2xl font-extrabold uppercase tracking-[0.04em] break-words ${
                        isDarkMode
                          ? "text-white drop-shadow-[0_0_12px_rgba(74,222,128,0.2)]"
                          : "text-[#0a1912]"
                      }`}
                    >
                      {profile.name}
                    </h2>
                  )}
                </div>

                {/* Bio */}
                <div
                  className={`relative rounded-2xl border p-4 sm:p-5 overflow-hidden ${
                    isDarkMode
                      ? "bg-black/45 border-emerald-900/75"
                      : "bg-white/85 border-emerald-200/90 shadow-xs"
                  }`}
                >
                  <span
                    className={`block text-[10px] font-['Orbitron',sans-serif] font-bold uppercase tracking-[0.14em] mb-1.5 ${
                      isDarkMode ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  >
                    Sobre Mim
                  </span>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed break-words ${
                      isDarkMode ? "text-zinc-200" : "text-[#1d3128]"
                    }`}
                  >
                    {profile.bio || "Nenhuma biografia informada."}
                  </p>
                </div>

                {/* Cargo & Especialidades */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {profile.role_title && (
                    <div
                      className={`rounded-2xl border p-4 flex items-start gap-3 transition-all duration-300 ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/60"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-400 shadow-xs"
                      }`}
                    >
                      <span
                        className={`p-2.5 rounded-xl border shrink-0 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                        }`}
                      >
                        <Shield size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-[10px] font-mono font-bold uppercase tracking-[0.18em] mb-1.5 ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
                          Cargo / Função
                        </span>
                        <span
                          className={`font-['Orbitron',sans-serif] text-[11px] font-bold uppercase tracking-wider block truncate ${
                            isDarkMode ? "text-white" : "text-[#0a1912]"
                          }`}
                        >
                          {profile.role_title}
                        </span>
                      </div>
                    </div>
                  )}

                  {specialtiesList.length > 0 && (
                    <div
                      className={`rounded-2xl border p-4 flex items-start gap-3 transition-all duration-300 ${
                        isDarkMode
                          ? "bg-black/45 border-emerald-900/75 hover:border-emerald-500/60"
                          : "bg-white/85 border-emerald-200/90 hover:border-emerald-400 shadow-xs"
                      }`}
                    >
                      <span
                        className={`p-2.5 rounded-xl border shrink-0 ${
                          isDarkMode
                            ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-700"
                        }`}
                      >
                        <Award size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-[10px] font-mono font-bold uppercase tracking-[0.18em] mb-2 ${
                            isDarkMode ? "text-zinc-400" : "text-[#3a5246]"
                          }`}
                        >
                          Especialidades
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {specialtiesList.map((specialty, index) => (
                            <span
                              key={index}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                                isDarkMode
                                  ? "bg-emerald-950/80 border-emerald-500/35 text-emerald-200"
                                  : "bg-emerald-50 border-emerald-300/80 text-emerald-800"
                              }`}
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* MODO EDIÇÃO */
              <form
                onSubmit={handleSave}
                className="space-y-4 sm:space-y-5 pt-1"
              >
                <div
                  className={`flex items-center gap-2 pb-3 border-b ${
                    isDarkMode
                      ? "border-emerald-900/70"
                      : "border-emerald-200/90"
                  }`}
                >
                  <Briefcase
                    className={`w-4 h-4 ${
                      isDarkMode ? "text-emerald-400" : "text-emerald-700"
                    }`}
                  />
                  <h3
                    className={`font-['Orbitron',sans-serif] text-xs sm:text-sm font-bold uppercase tracking-[0.12em] ${
                      isDarkMode ? "text-white" : "text-[#0a1912]"
                    }`}
                  >
                    Configurações do Perfil Admin
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>
                      Nome Real (Fixo do Login)
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      disabled
                      className={`w-full border rounded-xl py-2.5 sm:py-3 px-3.5 text-sm cursor-not-allowed opacity-70 ${
                        isDarkMode
                          ? "bg-black/30 border-emerald-950 text-zinc-400"
                          : "bg-[#d6e9e0]/60 border-emerald-200 text-[#3a5246]"
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>
                      Apelido em Destaque (Opcional)
                    </label>
                    <input
                      type="text"
                      value={profile.nickname}
                      onChange={(e) =>
                        setProfile({ ...profile, nickname: e.target.value })
                      }
                      placeholder="Ex: Coach Master"
                      className={fieldBaseClass}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className={labelBaseClass}>Sobre Mim / Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    className={`${fieldBaseClass} resize-none`}
                    placeholder="Escreva algo sobre sua trajetória e metodologia..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>Cargo / Função</label>
                    <select
                      value={profile.role_title}
                      onChange={(e) =>
                        setProfile({ ...profile, role_title: e.target.value })
                      }
                      className={`${fieldBaseClass} cursor-pointer`}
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

                  <div className="space-y-1.5">
                    <label className={labelBaseClass}>
                      Especialidades (separadas por vírgula)
                    </label>
                    <input
                      type="text"
                      value={profile.specialties}
                      onChange={(e) =>
                        setProfile({ ...profile, specialties: e.target.value })
                      }
                      placeholder="Musculação, Nutrição, Biomecânica"
                      className={fieldBaseClass}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="group/btn relative w-full sm:flex-1 overflow-hidden rounded-xl py-3 sm:py-3.5 px-5 font-['Orbitron',sans-serif] font-bold tracking-[0.12em] text-xs uppercase text-white bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 hover:from-emerald-500 hover:via-teal-400 hover:to-emerald-600 shadow-[0_0_22px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                    <span className="relative flex items-center gap-2">
                      {isSaving ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <>
                          <Check size={15} />
                          <span>Salvar Alterações</span>
                        </>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className={`w-full sm:w-auto px-5 py-3 sm:py-3.5 border rounded-xl font-['Orbitron',sans-serif] font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      isDarkMode
                        ? "bg-black/45 border-emerald-900/80 text-zinc-200 hover:border-emerald-500/60"
                        : "bg-white/85 border-emerald-300 text-[#0a1912] hover:border-emerald-600"
                    }`}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
