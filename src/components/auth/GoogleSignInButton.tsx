"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { GoogleLogo } from "@/components/layout/SocialIcons";
import { getErrorMessage } from "@/lib/api/client";
import { appConfig } from "@/lib/config";
import { useAuth } from "@/providers/AuthProvider";
import type { SelfAssignableRole, User } from "@/types/user";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        ux_mode?: "popup" | "redirect";
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type?: "standard" | "icon";
          theme?: "outline" | "filled_blue" | "filled_black";
          size?: "large" | "medium" | "small";
          text?: "signin_with" | "signup_with" | "continue_with";
          shape?: "pill" | "rectangular";
          width?: number;
          logo_alignment?: "left" | "center";
        },
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

interface GoogleSignInButtonProps {
  /** Role for a first-time Google sign-up. Ignored for existing accounts. */
  role?: SelfAssignableRole;
  text?: "signin_with" | "signup_with" | "continue_with";
  onSuccess: (user: User) => void;
}

/**
 * Google Identity Services button. Google returns a signed ID token, which the API verifies
 * with Google before creating a session. The client secret never reaches the browser.
 */
export function GoogleSignInButton({
  role,
  text = "continue_with",
  onSuccess,
}: GoogleSignInButtonProps) {
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [pending, setPending] = useState(false);

  // Keep the latest values for the callback that Google holds on to.
  const latest = useRef({ role, onSuccess, loginWithGoogle });
  useEffect(() => {
    latest.current = { role, onSuccess, loginWithGoogle };
  });

  const handleCredential = useCallback(async (response: GoogleCredentialResponse) => {
    if (!response.credential) {
      toast.error("Google sign-in was cancelled.");
      return;
    }
    setPending(true);
    try {
      const user = await latest.current.loginWithGoogle(response.credential, latest.current.role);
      latest.current.onSuccess(user);
    } catch (error) {
      toast.error(getErrorMessage(error, "Google sign-in failed. Please try again."));
    } finally {
      setPending(false);
    }
  }, []);

  useEffect(() => {
    const clientId = appConfig.googleClientId;
    const container = containerRef.current;
    if (!scriptReady || !clientId || !container || !window.google) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => void handleCredential(response),
      ux_mode: "popup",
      cancel_on_tap_outside: true,
    });
    container.replaceChildren();
    window.google.accounts.id.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "pill",
      text,
      logo_alignment: "center",
      width: Math.min(400, Math.max(220, container.offsetWidth)),
    });
  }, [scriptReady, handleCredential, text]);

  if (!appConfig.googleClientId) {
    return (
      <div className="space-y-1.5">
        <button
          type="button"
          disabled
          className="flex h-11 w-full cursor-not-allowed items-center justify-center gap-3 rounded-full border border-line bg-white text-sm font-semibold text-muted opacity-70"
        >
          <GoogleLogo className="size-4" /> Continue with Google
        </button>
        <p className="text-center text-xs text-muted">
          Google sign-in is not configured for this environment.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div
        ref={containerRef}
        className="flex min-h-11 w-full justify-center"
        aria-busy={!scriptReady || pending}
      />
      {(!scriptReady || pending) && (
        <div className="absolute inset-0 flex items-center justify-center gap-3 rounded-full border border-line bg-white text-sm font-semibold text-muted">
          <GoogleLogo className="size-4" />{" "}
          {pending ? "Signing in with Google…" : "Loading Google…"}
        </div>
      )}
    </div>
  );
}
