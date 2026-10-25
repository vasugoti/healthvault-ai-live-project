"use client";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://healthvault-ai-live-project.onrender.com")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

interface User {
  id: string;
  email: string;
  full_name: string;
  date_of_birth: string | null;
  sex: string | null;
  user_entered_conditions: string[];
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
}

interface SignupData {
  email: string;
  password: string;
  full_name: string;
  date_of_birth?: string;
  sex?: string;
  user_entered_conditions?: string[];
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load token from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("hv_access_token");
    if (token) {
      setAccessToken(token);
      fetchMe(token).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchMe = async (token: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        logout();
      }
    } catch {
      logout();
    }
  };

  const login = async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);

    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Login failed");
    }

    const data = await res.json();
    localStorage.setItem("hv_access_token", data.access_token);
    localStorage.setItem("hv_refresh_token", data.refresh_token);
    setAccessToken(data.access_token);
    setUser(data.user);
  };

  const signup = async (signupData: SignupData) => {
    const res = await fetch(`${API_BASE}/api/v1/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(signupData),
    });

    if (!res.ok) {
      const err = await res.json();
      const message = typeof err.detail === "string"
        ? err.detail
        : Array.isArray(err.detail)
          ? err.detail.map((e: any) => e.msg || e.detail).join(", ")
          : "Signup failed";
      throw new Error(message);
    }

    const data = await res.json();
    localStorage.setItem("hv_access_token", data.access_token);
    localStorage.setItem("hv_refresh_token", data.refresh_token);
    setAccessToken(data.access_token);
    setUser(data.user);
  };

  const logout = useCallback(() => {
    localStorage.removeItem("hv_access_token");
    localStorage.removeItem("hv_refresh_token");
    setAccessToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
