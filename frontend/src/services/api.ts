import axios from "axios";

const rawUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
const baseURL = rawUrl.replace(/\/+$/, "");

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("@FitnessApp:token") || localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
