import type { UserRole } from "@/types/user";

/** Where each role lands after signing in. */
export const ROLE_HOME: Record<UserRole, string> = {
  admin: "/dashboard",
  manager: "/dashboard",
  customer: "/dashboard",
};

/**
 * Accepts only same-site relative paths ("/dashboard?tab=1"), never "//evil.com",
 * "/\\evil.com" or absolute URLs, so the login redirect cannot be used for phishing.
 */
export const safeRedirectPath = (value: string | null | undefined): string | null => {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }
  if (/[\u0000-\u001f]/.test(value)) {
    return null;
  }
  // Never bounce back into the auth pages themselves.
  if (/^\/(login|register|forgot-password|reset-password)(\/|\?|$)/.test(value)) {
    return null;
  }
  return value;
};

export const postLoginPath = (role: UserRole, redirect: string | null | undefined) =>
  safeRedirectPath(redirect) ?? ROLE_HOME[role];

export const loginPathWithRedirect = (pathWithSearch: string) =>
  `/login?redirect=${encodeURIComponent(pathWithSearch)}`;
