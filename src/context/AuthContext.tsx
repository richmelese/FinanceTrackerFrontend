// src/context/AuthContext.tsx
import { createContext, useContext, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api, LoginPayload } from "@/services/api";

interface AuthContextType {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const login = async (username: string, password: string) => {
    const payload: LoginPayload = { username, password };
    const res = await api.login(payload);

    const token = res.data?.token;
    if (!token) throw new Error("Login failed: no token returned");

    // ✅ Save token
    localStorage.setItem("auth_token", token);

    // ✅ Redirect after login
    navigate("/dashboard"); // change if your route is different
  };

  const logout = () => {
    // ✅ Remove token
    localStorage.removeItem("auth_token");

    // ✅ Redirect to login
    navigate("/login", { replace: true });
  };

  return (
    <AuthContext.Provider value={{ login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};