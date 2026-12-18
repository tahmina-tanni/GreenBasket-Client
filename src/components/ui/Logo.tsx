import Link from "next/link";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-9", className)}>
      <rect width="40" height="40" rx="12" className="fill-brand-700" />
      <path
        d="M9 17h22l-2.4 11.2A3 3 0 0 1 25.7 31H14.3a3 3 0 0 1-2.9-2.8L9 17Z"
        className="fill-citrus-400"
      />
      <path d="M13 17 18 9M27 17 22 9" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M20 27c0-4 2.5-6.5 6-7-0.2 3.8-2.4 6.6-6 7Zm0 0c0-3-1.9-5-4.6-5.4.2 2.9 1.9 5 4.6 5.4Z"
        className="fill-brand-700"
      />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label="GreenBasket home"
    >
      <LogoMark />
      <span
        className={cn(
          "font-display text-[1.35rem] font-semibold tracking-tight",
          inverted ? "text-white" : "text-brand-900",
        )}
      >
        Green<span className={inverted ? "text-citrus-300" : "text-brand-500"}>Basket</span>
      </span>
    </Link>
  );
}
