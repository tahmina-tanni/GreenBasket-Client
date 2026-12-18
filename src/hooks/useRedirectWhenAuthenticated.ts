"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { postLoginPath } from "@/lib/auth/redirect";
import { useAuth } from "@/providers/AuthProvider";

/**
 * Sends a visitor who is already signed in away from the login/register pages.
 * Done on the client after the server has confirmed the session, so a stale cookie
 * can never cause a redirect loop.
 */
export function useRedirectWhenAuthenticated(redirect: string | null) {
  const { user, status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(postLoginPath(user.role, redirect));
    }
  }, [status, user, redirect, router]);

  return status;
}
