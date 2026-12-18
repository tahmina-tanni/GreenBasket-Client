"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Apple,
  ArrowRight,
  BadgePercent,
  Carrot,
  ChevronLeft,
  ChevronRight,
  Citrus,
  Clock,
  Croissant,
  Egg,
  Fish,
  Leaf,
  type LucideIcon,
  Milk,
  Salad,
  ShoppingBasket,
  Truck,
  Wheat,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface Slide {
  eyebrow: string;
  title: string;
  description: string;
  cta: { href: string; label: string };
  secondary: { href: string; label: string };
  badge: { Icon: LucideIcon; title: string; text: string };
  icons: LucideIcon[];
  /** Background of the illustration panel. */
  panel: string;
  accent: string;
}

const SLIDES: Slide[] = [
  {
    eyebrow: "Fresh every morning",
    title: "Farm-fresh produce, picked for your kitchen today.",
    description:
      "Crisp vegetables, ripe seasonal fruit and leafy greens from neighbourhood stores you trust, ready when you are.",
    cta: { href: "/shop", label: "Shop now" },
    secondary: { href: "/shop?availability=available", label: "See what's in stock" },
    badge: { Icon: Leaf, title: "Locally sourced", text: "From stores near you" },
    icons: [Apple, Carrot, Salad, Citrus, Leaf, Wheat],
    panel: "from-brand-600 via-brand-700 to-brand-900",
    accent: "bg-citrus-400 text-brand-950",
  },
  {
    eyebrow: "Weekly deals",
    title: "Fill your basket for less with this week's offers.",
    description:
      "Real discounts from local stores on dairy, bakery and pantry staples, with the savings shown on every product.",
    cta: { href: "/shop?discounted=true&sort=discount_desc", label: "Shop now" },
    secondary: { href: "/shop?featured=true", label: "Browse featured picks" },
    badge: { Icon: BadgePercent, title: "Real savings", text: "Discounts shown on every item" },
    icons: [Milk, Croissant, Egg, Wheat, ShoppingBasket, Citrus],
    panel: "from-citrus-500 via-citrus-400 to-citrus-300",
    accent: "bg-brand-700 text-white",
  },
  {
    eyebrow: "Delivered to your door",
    title: "From the corner store straight to your doorstep.",
    description:
      "Order from several stores in one place, choose cash on delivery or pay online, and follow every order as it travels.",
    cta: { href: "/shop", label: "Shop now" },
    secondary: { href: "/register", label: "Create an account" },
    badge: { Icon: Clock, title: "Track every order", text: "From store to doorstep" },
    icons: [Truck, Fish, Apple, Milk, Carrot, Egg],
    panel: "from-brand-900 via-brand-800 to-brand-600",
    accent: "bg-white text-brand-900",
  },
];

const AUTOPLAY_MS = 6500;

/** Decorative arrangement of grocery icons; positions are fixed so slides line up. */
const TILE_POSITIONS = [
  "left-[8%] top-[10%] size-20 sm:size-24",
  "right-[10%] top-[6%] size-16 sm:size-20",
  "left-[38%] top-[34%] size-24 sm:size-32",
  "left-[8%] top-[46%] size-16 sm:size-20",
  "right-[8%] bottom-[18%] size-20 sm:size-24",
  "right-[38%] bottom-[4%] size-14 sm:size-16",
];

function Illustration({ slide }: { slide: Slide }) {
  const BadgeIcon = slide.badge.Icon;
  return (
    <div
      className={cn(
        "relative aspect-[5/4] w-full overflow-hidden rounded-[2rem] bg-gradient-to-br shadow-2xl sm:aspect-square lg:aspect-[5/5]",
        slide.panel,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
      />
      {slide.icons.map((Icon, index) => (
        <motion.span
          key={index}
          aria-hidden
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.15 + index * 0.07, type: "spring", stiffness: 220, damping: 18 }}
          className={cn(
            "absolute flex items-center justify-center rounded-3xl bg-white/90 text-brand-700 shadow-lg backdrop-blur",
            TILE_POSITIONS[index],
          )}
        >
          <Icon className="size-1/2" strokeWidth={1.6} />
        </motion.span>
      ))}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.55, duration: 0.4 }}
        className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl"
      >
        <span className={cn("flex size-11 items-center justify-center rounded-xl", slide.accent)}>
          <BadgeIcon aria-hidden className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-bold text-ink">{slide.badge.title}</span>
          <span className="block text-xs text-muted">{slide.badge.text}</span>
        </span>
      </motion.div>
    </div>
  );
}

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();

  const go = useCallback((next: number, dir: number) => {
    setDirection(dir);
    setIndex((next + SLIDES.length) % SLIDES.length);
  }, []);

  // Auto-advance, except while the shopper hovers/focuses the hero or prefers reduced motion.
  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setTimeout(() => go(index + 1, 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, go]);

  const slide = SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="GreenBasket highlights"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        aria-hidden
        className="absolute -right-40 -top-40 size-[32rem] rounded-full bg-brand-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-48 -left-32 size-[26rem] rounded-full bg-citrus-300/25 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
        <div className="min-h-[22rem] sm:min-h-[20rem]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${SLIDES.length}`}
              initial={{ opacity: 0, x: direction * 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -32 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-card">
                <span className="size-2 rounded-full bg-brand-500" /> {slide.eyebrow}
              </p>
              <h1 className="mt-6 text-4xl font-semibold leading-[1.08] text-brand-950 sm:text-5xl xl:text-6xl">
                {slide.title}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{slide.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={slide.cta.href} size="lg">
                  {slide.cta.label} <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
                <ButtonLink href={slide.secondary.href} size="lg" variant="outline">
                  {slide.secondary.label}
                </ButtonLink>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.45 }}
            >
              <Illustration slide={slide} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-7xl items-center gap-4 px-4 pb-10 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go(index - 1, -1)}
          aria-label="Previous slide"
          className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Choose a slide">
          {SLIDES.map((item, i) => (
            <button
              key={item.eyebrow}
              type="button"
              onClick={() => go(i, i > index ? 1 : -1)}
              aria-label={`Show slide ${i + 1}: ${item.eyebrow}`}
              aria-current={i === index ? "true" : undefined}
              className="group flex h-11 items-center"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300",
                  i === index ? "w-10 bg-brand-700" : "w-2 bg-brand-200 group-hover:bg-brand-300",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1, 1)}
          aria-label="Next slide"
          className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
    </section>
  );
}
