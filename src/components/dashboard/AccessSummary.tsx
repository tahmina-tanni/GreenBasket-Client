"use client";

import { useEffect, useState } from "react";
import { CircleAlert, ShieldCheck, ShoppingBasket, Store } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/api/client";
import { userService, type AccessScope } from "@/services/user.service";
import type { UserRole } from "@/types/user";

type State =
  { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; scope: AccessScope };

/** Shows what the API grants this role, as verified by the role-protected endpoint. */
export function AccessSummary({ role }: { role: UserRole }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    userService
      .getAccessScope(role, controller.signal)
      .then(({ data }) => setState({ kind: "ready", scope: data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ kind: "error", message: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, [role, attempt]);

  if (state.kind === "loading") {
    return (
      <div aria-busy className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <div className="h-5 w-40 animate-pulse rounded bg-brand-100" />
        <div className="mt-4 h-4 w-full animate-pulse rounded bg-brand-50" />
        <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-brand-50" />
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold text-red-800">Could not verify your access</p>
            <p className="mt-1 text-sm text-red-700">{state.message}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setState({ kind: "loading" });
                setAttempt((value) => value + 1);
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { scope } = state;

  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          {scope.role === "manager" ? (
            <Store aria-hidden className="size-5" />
          ) : scope.role === "customer" ? (
            <ShoppingBasket aria-hidden className="size-5" />
          ) : (
            <ShieldCheck aria-hidden className="size-5" />
          )}
        </span>
        <div>
          <h2 className="font-sans text-lg font-bold">Access verified</h2>
          <p className="text-sm text-muted">Confirmed by the GreenBasket API for your role.</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-cream p-4 text-sm leading-6">
        {scope.role === "admin" && (
          <p>You have platform-wide administrator access to stores, users, orders and payments.</p>
        )}
        {scope.role === "customer" && (
          <p>You can shop from every GreenBasket store and manage your own orders.</p>
        )}
        {scope.role === "manager" &&
          (scope.store ? (
            <p>
              You manage <strong>{scope.store.name}</strong> ({scope.store.city}). Store status:{" "}
              <strong className="capitalize">{scope.store.status}</strong>. You can only access data
              belonging to this store.
            </p>
          ) : (
            <p>
              No store is assigned to your account yet. An administrator assigns each store to its
              manager; store tools become available once that is done.
            </p>
          ))}
      </div>
    </div>
  );
}
