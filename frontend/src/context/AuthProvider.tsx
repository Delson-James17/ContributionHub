import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/authApi";
import type { AuthUser } from "../types";
import type { RegisterInput } from "../types";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

const login = async (email: string, password: string) => {
  const res = await authApi.login(email, password);
  localStorage.setItem("accessToken", res.data.accessToken);
  setUser(res.data.user);
  return res.data.user;   // 🔥 return user so LoginPage can redirect by role
};



  const register = async (params: RegisterInput): Promise<void> => {
    await authApi.register(params);
  };

  const logout = async (): Promise<void> => {
    await authApi.logout();
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  // ⭐ FIXED loadUser (ONLY call /auth/me when token exists)
  const loadUser = async () => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.me();
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // ⭐ FIXED useEffect
  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
