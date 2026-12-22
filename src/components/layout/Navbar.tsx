"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShoppingCart, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { UserMenu } from "./UserMenu";

interface NavItem {
  href: string;
  label: string;
}

const PUBLIC_LINKS: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/assistant", label: "Assistant" },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export function Navbar() {
  const pathname = usePathname();
  const { user, status } = useAuth();
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  // After sign-in the Dashboard link is added; it opens the dashboard for the user's role.
  const links: NavItem[] = user
    ? [...PUBLIC_LINKS, { href: "/dashboard", label: "Dashboard" }]
    : PUBLIC_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  isActive(pathname, link.href)
                    ? "bg-brand-100 text-brand-800"
                    : "text-muted hover:bg-brand-50 hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user?.role === "customer" && (
            <Link
              href="/cart"
              aria-label={`My cart, ${count} item${count === 1 ? "" : "s"}`}
              className="relative inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-50"
            >
              <ShoppingCart className="size-5" aria-hidden />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-brand-700 px-1 text-[11px] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          )}

          {status === "loading" ? (
            <span aria-hidden className="h-10 w-28 animate-pulse rounded-full bg-brand-100/70" />
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink href="/login" variant="ghost" size="sm">
                Login
              </ButtonLink>
              <ButtonLink href="/register" size="sm">
                Register
              </ButtonLink>
            </div>
          )}

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-50 md:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-line bg-cream md:hidden">
          <ul className="mx-auto max-w-7xl space-y-1 px-4 py-3 sm:px-6">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={cn(
                    "block rounded-xl px-4 py-3 font-semibold",
                    isActive(pathname, link.href)
                      ? "bg-brand-100 text-brand-800"
                      : "hover:bg-brand-50",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {user?.role === "customer" && (
              <li>
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-3 font-semibold hover:bg-brand-50"
                >
                  My Cart{" "}
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-sm">{count}</span>
                </Link>
              </li>
            )}
            {!user && status !== "loading" && (
              <li className="grid grid-cols-2 gap-2 pt-2 sm:hidden">
                <ButtonLink href="/login" variant="outline" fullWidth>
                  Login
                </ButtonLink>
                <ButtonLink href="/register" fullWidth>
                  Register
                </ButtonLink>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
