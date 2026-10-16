import React, {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import type { User, RegisterData } from "../types/auth";

import {
  getMe,
  loginUser,
  registerUser,
} from "../services/auth";

import {
  getToken,
  saveToken,
  removeToken,
} from "../services/tokenStorage";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (
    username: string,
    password: string
  ) => Promise<void>;

  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    await removeToken();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const savedToken = await getToken();

        if (!savedToken) return;

        const currentUser = await getMe(savedToken);

        if (active) {
          setToken(savedToken);
          setUser(currentUser);
        }
      } catch {
        // Не удалось восстановить сессию.
        // Например, токен истёк или сервер недоступен.
        await removeToken();
      } finally {
        if (active) setIsLoading(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async (
    username: string,
    password: string
  ) => {
    const result = await loginUser(username, password);
    const currentUser = await getMe(result.access_token);

    await saveToken(result.access_token);

    setToken(result.access_token);
    setUser(currentUser);
  };

  const register = async (data: RegisterData) => {
    await registerUser(data);
    await login(data.username, data.password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
