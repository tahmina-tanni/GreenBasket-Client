import { api } from "@/lib/api/client";
import type { LoginValues, RegisterValues } from "@/lib/validation/auth";
import type { SelfAssignableRole, User } from "@/types/user";

type UserPayload = { user: User };

export const authService = {
  register: (values: RegisterValues) =>
    api.post<UserPayload>("/auth/register", {
      ...values,
      photoURL: values.photoURL || undefined,
    }),

  login: (values: LoginValues) => api.post<UserPayload>("/auth/login", values),

  loginWithGoogle: (credential: string, role?: SelfAssignableRole) =>
    api.post<UserPayload & { isNewUser: boolean }>("/auth/google", { credential, role }),

  /** Current user; transparently refreshes an expired access token once. */
  me: (signal?: AbortSignal) => api.get<UserPayload>("/auth/me", { signal }),

  logout: () => api.post<undefined>("/auth/logout"),

  logoutAll: () => api.post<{ revokedSessions: number }>("/auth/logout-all"),

  forgotPassword: (email: string) => api.post<undefined>("/auth/forgot-password", { email }),

  resetPassword: (token: string, password: string) =>
    api.post<undefined>("/auth/reset-password", { token, password }),

  changePassword: (currentPassword: string | undefined, newPassword: string) =>
    api.patch<undefined>("/auth/change-password", { currentPassword, newPassword }),
};
