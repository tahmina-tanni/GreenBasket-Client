"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { House, Menu, X } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";
import { Logo } from "@/components/ui/Logo";
import { Spinner } from "@/components/ui/Spinner";
import { loginPathWithRedirect } from "@/lib/auth/redirect";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/AuthProvider";
import { ROLE_LABELS } from "@/types/user";
import { DASHBOARD_NAV } from "./navigation";

/**
 * Client-side guard + layout for every dashboard page. `proxy.ts` already redirects
 * visitors without session cookies; this confirms the session with the API (refreshing
 * it if needed) so a reload of any dashboard route keeps a signed-in user in place.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      const query = searchParams.toString();
      router.replace(loginPathWithRedirect(query ? `${pathname}?${query}` : pathname));
    }
  }, [status, pathname, searchParams, router]);

  if (status !== "authenticated" || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted">
          <Spinner className="size-8 text-brand-600" label="Checking your session" />
          <p className="text-sm">Checking your session…</p>
        </div>
      </div>
    );
  }

  const items = DASHBOARD_NAV[user.role];

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 p-4">
      {items.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setNavOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition",
              active ? "bg-white text-brand-900 shadow-sm" : "text-brand-100 hover:bg-white/10",
            )}
          >
            <Icon aria-hidden className="size-[18px]" />
            {label}
          </Link>
        );
      })}
      <div className="mt-auto border-t border-white/10 pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-brand-100 hover:bg-white/10"
        >
          <House aria-hidden className="size-[18px]" /> Back to store
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-brand-900 lg:flex">
        <div className="px-6 py-6">
          <Logo inverted />
        </div>
        <p className="px-8 text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
          {ROLE_LABELS[user.role]}
        </p>
        {nav}
      </aside>

      {/* Mobile drawer */}
      {navOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-brand-950/50"
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85%] animate-fade-up flex-col bg-brand-900">
            <div className="flex items-center justify-between px-5 py-5">
              <Logo inverted />
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                className="flex size-10 items-center justify-center rounded-full text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur-md sm:px-6 lg:px-10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="flex size-10 items-center justify-center rounded-full hover:bg-brand-50 lg:hidden"
              aria-label="Open dashboard menu"
            >
              <Menu className="size-5" />
            </button>
            <p className="font-semibold text-muted">
              <span className="hidden sm:inline">{ROLE_LABELS[user.role]} </span>Dashboard
            </p>
          </div>
          <UserMenu user={user} />
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
