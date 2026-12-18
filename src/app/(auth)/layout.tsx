import Link from "next/link";
import { ArrowLeft, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

const HIGHLIGHTS = [
  { Icon: Leaf, text: "Fresh produce from trusted local stores" },
  { Icon: Truck, text: "Fast delivery with live order tracking" },
  { Icon: ShieldCheck, text: "Secure sign-in and protected checkout" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-24 top-24 size-96 rounded-full bg-brand-600/40 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-24 -left-16 size-80 rounded-full bg-citrus-400/20 blur-3xl"
        />
        <Logo inverted className="relative" />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold leading-tight">
            Your neighbourhood grocery, one tap away.
          </h2>
          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-4 text-brand-100">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  <Icon aria-hidden className="size-5 text-citrus-300" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-300">© {new Date().getFullYear()} GreenBasket</p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-10">
          <span className="lg:invisible">
            <Logo />
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-brand-50 hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" /> Back to home
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-5 pb-16 pt-4 sm:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
