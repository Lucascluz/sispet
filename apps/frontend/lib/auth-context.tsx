"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { api, getErrorMessage } from "./api";
import type {
  LoginDto,
  RegisterDto,
  AuthResponseDto,
} from "@shared/dtos/auth.dto";

interface AuthContextType {
  tokens: AuthResponseDto | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [tokens, setTokens] = useState<AuthResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Initialize auth state from localStorage
  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");


    if (
      accessToken &&
      refreshToken
    ) {
      try {
        setTokens({
          accessToken,
          refreshToken,
        });
      } catch (e) {
        console.error("[AuthProvider] Failed to parse tokens from localStorage", e);
        localStorage.removeItem("tokens");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (data: LoginDto) => {
      try {
        // The API interceptor extracts data from { status: 'success', data: {...} }
        const response = await api.post<AuthResponseDto>("/auth/login", data);
        const authResp = response.data;

        localStorage.setItem("accessToken", authResp.accessToken);
        localStorage.setItem("refreshToken", authResp.refreshToken);

        setTokens(authResp);
        // Don't redirect here - let the login page useEffect handle it
        // after state is properly updated
      } catch (error) {
        throw new Error(getErrorMessage(error));
      }
    },
    []
  );

  const register = useCallback(
    async (data: RegisterDto) => {
      try {
        // The API interceptor extracts data from { status: 'success', data: {...} }
        const response = await api.post<AuthResponseDto>(
          "/auth/register",
          data
        );
        const authResp = response.data;

        localStorage.setItem("accessToken", authResp.accessToken);
        localStorage.setItem("refreshToken", authResp.refreshToken);

        setTokens(authResp);
        // Don't redirect here - let the register page useEffect handle it
      } catch (error) {
        throw new Error(getErrorMessage(error));
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        await api.post("/auth/logout", { refreshToken });
      }
    } catch {
      // Ignore logout errors
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("tokens");
      setTokens(null);
      router.push("/login");
    }
  }, [router]);

  const value: AuthContextType = {
    tokens,
    isLoading,
    isAuthenticated: !!tokens,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
