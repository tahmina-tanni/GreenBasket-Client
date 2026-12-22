"use client";

import { ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAuth } from "@/providers/AuthProvider";
import { ROLE_LABELS, type UserRole } from "@/types/user";

/**
 * Shows a clear message when a page belongs to another role. This is only guidance: the
 * API checks the role (and the manager's store) on every request and returns no data.
 */
export function RoleGate({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role === role) return <div className="mx-auto max-w-6xl space-y-6">{children}</div>;
  return (
    <EmptyState
      icon={ShieldAlert}
      title="This page isn't part of your dashboard"
      description={`It is only available to ${ROLE_LABELS[role]} accounts.`}
      action={<ButtonLink href="/dashboard">Back to overview</ButtonLink>}
    />
  );
}
