"use client";

import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";

/** Primary calls to action that adapt to the visitor's session. */
export function HomeActions() {
  const { user, status } = useAuth();

  if (status === "loading") {
    return <div aria-hidden className="h-12 w-64 animate-pulse rounded-full bg-brand-100" />;
  }

  if (user) {
    return (
      <ButtonLink href="/dashboard" size="lg">
        Go to your dashboard <ArrowRight aria-hidden className="size-4" />
      </ButtonLink>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href="/register" size="lg">
        Create a free account <ArrowRight aria-hidden className="size-4" />
      </ButtonLink>
      <ButtonLink href="/login" size="lg" variant="outline">
        I already have an account
      </ButtonLink>
    </div>
  );
}
