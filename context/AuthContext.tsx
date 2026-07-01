"use client";

import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { TokenManager } from "@/src/services/handleToken";
import { toast } from "react-toastify";
import { setupInterceptors } from "@/src/services/axiosInterceptor";

export interface User {
  userId: string;
  email: string;
}

interface DecodedUser {
  userId: string;
  email: string;
  exp: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeToken(token: string): DecodedUser | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const login = (token: string) => {
    TokenManager.setToken(token);
    const decoded = decodeToken(token);
    if (decoded) {
      setUser({ userId: decoded.userId, email: decoded.email });
      setIsAuthenticated(true);
    }
  };

  const logout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
    } catch (error) {
      console.error("Backend logout request failed:", error);
    } finally {
      TokenManager.removeToken();
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const refreshSession = async (): Promise<boolean> => {
    try {
      const { data } = await axios.post(
        "/api/auth/refresh",
        {},
        { withCredentials: true }
      );

      const newAccessToken = data.accessToken;
      if (newAccessToken) {
        login(newAccessToken);
        return true;
      }
      return false;
    } catch (error) {
      console.warn("Silent refresh failed:", error);
      return false;
    }
  };

  useEffect(() => {
    setupInterceptors(() => {
      TokenManager.removeToken();
      setUser(null);
      setIsAuthenticated(false);
      toast.warn("Your session has expired. Please sign in again.", {
        toastId: "session-expired",
      });
      window.location.href = "/account-manage";
    });
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      const refreshed = await refreshSession();
      if (!refreshed) {
        if (TokenManager.isToken()) {
          TokenManager.removeToken();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
