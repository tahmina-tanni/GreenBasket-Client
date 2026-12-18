export const USER_ROLES = ["admin", "manager", "customer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export type SelfAssignableRole = Exclude<UserRole, "admin">;

export type UserStatus = "active" | "inactive";
export type AuthProvider = "credentials" | "google";

/** The public user shape returned by the API (private fields are stripped server-side). */
export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  status: UserStatus;
  authProviders: AuthProvider[];
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  manager: "Store Manager",
  customer: "Customer",
};
