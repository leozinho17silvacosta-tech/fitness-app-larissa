import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  experience_level?: string;
  role?: string;
}

interface AuthContextData {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    phone: string,
    experienceLevel: string,
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("@FitnessApp:user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    try {
      // Utilizando a instância centralizada 'api'
      const response = await api.post("/api/auth/login", { email, password });
      const data = response.data;

      setUser(data.user);
      localStorage.setItem("@FitnessApp:user", JSON.stringify(data.user));
      localStorage.setItem("@FitnessApp:token", data.token);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error ||
          error.message ||
          "Não foi possível conectar ao servidor.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    phone: string,
    experienceLevel: string,
  ): Promise<void> => {
    setIsLoading(true);
    try {
      // Utilizando a instância centralizada 'api'
      const response = await api.post("/api/auth/register", {
        name,
        email,
        password,
        phone,
        experienceLevel,
      });

      const data = response.data;

      setUser(data.user);
      localStorage.setItem("@FitnessApp:user", JSON.stringify(data.user));
      localStorage.setItem("@FitnessApp:token", data.token);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error ||
          error.message ||
          "Não foi possível conectar ao servidor.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("@FitnessApp:user");
    localStorage.removeItem("@FitnessApp:token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextData => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de um AuthProvider");
  }

  return context;
};
