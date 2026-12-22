import Link from "next/link";
import { CreditCard, ShieldCheck, Truck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { FacebookLogo, InstagramLogo, XLogo, YoutubeLogo } from "./SocialIcons";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/assistant", label: "Grocery Assistant" },
];

const ACCOUNT = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create an account" },
  { href: "/dashboard", label: "Dashboard" },
];

const SOCIAL = [
  { href: "https://x.com", label: "GreenBasket on X", Icon: XLogo },
  { href: "https://www.facebook.com", label: "GreenBasket on Facebook", Icon: FacebookLogo },
  { href: "https://www.instagram.com", label: "GreenBasket on Instagram", Icon: InstagramLogo },
  { href: "https://www.youtube.com", label: "GreenBasket on YouTube", Icon: YoutubeLogo },
];

const PROMISES = [
  { Icon: Truck, text: "Delivery to your doorstep" },
  { Icon: CreditCard, text: "Cash on delivery or online payment" },
  { Icon: ShieldCheck, text: "Secure accounts and checkout" },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="space-y-4">
            <Logo inverted />
            <p className="max-w-sm text-sm leading-6 text-brand-200">
              GreenBasket connects you with trusted local grocery stores. Browse fresh products,
              order in minutes and get them delivered to your door.
            </p>
            <ul className="flex gap-2" aria-label="Social media">
              {SOCIAL.map(({ href, label, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-citrus-400 hover:text-brand-950"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn title="Explore" links={EXPLORE} />
          <FooterColumn title="Account" links={ACCOUNT} />

          <div>
            <h2 className="font-sans text-sm font-bold uppercase tracking-[0.16em] text-white">
              Why GreenBasket
            </h2>
            <ul className="mt-4 space-y-3">
              {PROMISES.map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm text-brand-200">
                  <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-citrus-300" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-brand-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>
          <p>Smart grocery marketplace &amp; delivery</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="font-sans text-sm font-bold uppercase tracking-[0.16em] text-white">
        {title}
      </h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-brand-200 transition hover:text-citrus-300"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
