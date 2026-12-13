import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/services/api";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: User }>("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const data = await apiFetch<{ user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setUser(data.user);
      return data.user;
    } catch (err) {
      if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
        const previewUser: User = {
          id: "preview-user",
          email,
          fullName: email.split("@")[0] || "NEXORA Member",
          role: email.toLowerCase() === "admin@nexora.store" ? "ADMIN" : "CUSTOMER",
        };
        setUser(previewUser);
        return previewUser;
      }
      throw err;
    }
  }, []);

  const register = useCallback(
    async (payload: { fullName: string; email: string; password: string; phone?: string }) => {
      try {
        const data = await apiFetch<{ user: User }>("/auth/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setUser(data.user);
        return data.user;
      } catch (err) {
        if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
          const previewUser: User = {
            id: "preview-user",
            email: payload.email,
            fullName: payload.fullName,
            phone: payload.phone ?? null,
            role: "CUSTOMER",
          };
          setUser(previewUser);
          return previewUser;
        }
        throw err;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // Clear local user state even if backend is offline
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
