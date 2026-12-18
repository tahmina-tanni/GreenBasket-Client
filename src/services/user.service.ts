import { api } from "@/lib/api/client";
import type { ProfileValues } from "@/lib/validation/auth";
import type { User, UserRole } from "@/types/user";

export interface StoreSummary {
  id: string;
  name: string;
  slug: string;
  status: "active" | "inactive";
  city: string;
}

export type AccessScope =
  | { role: "admin"; scope: "platform" }
  | { role: "manager"; scope: "store"; store: StoreSummary | null }
  | { role: "customer"; scope: "customer" };

const ACCESS_PATH: Record<UserRole, string> = {
  admin: "/admin",
  manager: "/manager",
  customer: "/customer",
};

export const userService = {
  getProfile: () => api.get<{ user: User }>("/users/me"),

  /** Empty strings clear optional fields on the server. */
  updateProfile: (values: Partial<ProfileValues>) => api.patch<{ user: User }>("/users/me", values),

  /** Server-verified access scope for the signed-in role (e.g. the manager's assigned store). */
  getAccessScope: (role: UserRole, signal?: AbortSignal) =>
    api.get<AccessScope>(ACCESS_PATH[role], { signal }),
};
