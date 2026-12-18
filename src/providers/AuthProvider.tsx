"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onSessionExpired } from "@/lib/api/client";
import type { LoginValues, RegisterValues } from "@/lib/validation/auth";
import { authService } from "@/services/auth.service";
import type { SelfAssignableRole, User } from "@/types/user";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (values: LoginValues) => Promise<User>;
  loginWithGoogle: (credential: string, role?: SelfAssignableRole) => Promise<User>;
  /** Creates the account only; the user signs in afterwards. */
  register: (values: RegisterValues) => Promise<void>;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
  /** Replace the cached user after a profile update. */
  setUser: (user: User) => void;
  /** Re-read the session from the server. */
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const applyUser = useCallback((next: User | null) => {
    setUserState(next);
    setStatus(next ? "authenticated" : "unauthenticated");
  }, []);

  const fetchSession = useCallback(
    (signal?: AbortSignal) =>
      authService
        .me(signal)
        .then(({ data }) => applyUser(data.user))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          // 401/403 mean "not signed in". If the API is unreachable the session cannot be
          // confirmed either, so the user is treated as signed out and asked to sign in.
          applyUser(null);
        }),
    [applyUser],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchSession(controller.signal);
    return () => controller.abort();
  }, [fetchSession]);

  // Any request whose session can no longer be refreshed signs the user out locally.
  useEffect(() => onSessionExpired(() => applyUser(null)), [applyUser]);

  const login = useCallback(
    async (values: LoginValues) => {
      const { data } = await authService.login(values);
      applyUser(data.user);
      return data.user;
    },
    [applyUser],
  );

  const loginWithGoogle = useCallback(
    async (credential: string, role?: SelfAssignableRole) => {
      const { data } = await authService.loginWithGoogle(credential, role);
      applyUser(data.user);
      return data.user;
    },
    [applyUser],
  );

  const register = useCallback(async (values: RegisterValues) => {
    await authService.register(values);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      applyUser(null);
    }
  }, [applyUser]);

  const logoutAllDevices = useCallback(async () => {
    await authService.logoutAll();
    applyUser(null);
  }, [applyUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      login,
      loginWithGoogle,
      register,
      logout,
      logoutAllDevices,
      setUser: applyUser,
      reload: () => fetchSession(),
    }),
    [
      user,
      status,
      login,
      loginWithGoogle,
      register,
      logout,
      logoutAllDevices,
      applyUser,
      fetchSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
