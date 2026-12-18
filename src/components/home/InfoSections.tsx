"use client";

import { motion } from "motion/react";
import {
  BadgeDollarSign,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Truck,
  UserRound,
} from "lucide-react";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";
import { Reveal, SectionHeading } from "./Reveal";

const BENEFITS = [
  {
    Icon: Leaf,
    title: "Fresh and quality products",
    text: "Stores restock their own shelves, so what you see is what's on them today, with stock shown on every item.",
  },
  {
    Icon: BadgeDollarSign,
    title: "Affordable prices",
    text: "Compare stores in one place. Discounts show the original price next to the sale price, never hidden.",
  },
  {
    Icon: Truck,
    title: "Fast home delivery",
    text: "Your nearest stores deliver to your address, and you can follow each order from confirmation to your door.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure payment system",
    text: "Pay with cash on delivery or securely online. Card details go straight to the payment gateway, never to us.",
  },
];

/** "Why Choose GreenBasket?": the four benefits required by the brief. */
export function WhyChoose() {
  return (
    <section aria-labelledby="why-heading" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="why-heading"
          eyebrow="Why choose GreenBasket?"
          title="Grocery shopping that respects your time"
        />
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.08} className="h-full">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-card"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-citrus-100 text-citrus-700">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className="mt-5 font-sans text-lg font-bold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </motion.div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = [
  {
    Icon: UserRound,
    title: "Create your account",
    text: "Sign up as a customer to shop, or as a store manager to sell your groceries.",
  },
  {
    Icon: Store,
    title: "Browse local stores",
    text: "Search products across stores, filter by category or price and compare offers.",
  },
  {
    Icon: ShoppingBasket,
    title: "Check out your way",
    text: "Pay online or choose cash on delivery. Subtotal, discount and delivery are calculated for you.",
  },
  {
    Icon: Truck,
    title: "Track your delivery",
    text: "Follow every order from confirmation to your doorstep.",
  },
];

/** Additional section: how the service works, end to end. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-y border-line bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="how-heading"
          eyebrow="How it works"
          title="From your first sign-up to groceries at your door"
        />
        <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-line bg-cream p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
                      <Icon aria-hidden className="size-6" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-brand-200">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 font-sans text-lg font-bold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Closing call to action that adapts to the visitor's session. */
export function JoinCta() {
  const { user } = useAuth();
  return (
    <section aria-labelledby="join-heading" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-14 text-center sm:px-12">
            <div
              aria-hidden
              className="absolute -right-20 -top-20 size-72 rounded-full bg-brand-600/50 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-24 -left-16 size-72 rounded-full bg-citrus-400/20 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 id="join-heading" className="text-3xl font-semibold text-white sm:text-4xl">
                Ready to fill your basket?
              </h2>
              <p className="mt-4 text-brand-100">
                Join GreenBasket to shop from local stores, or register as a Store Manager to bring
                your shop online.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {user ? (
                  <ButtonLink href="/shop" size="lg" variant="secondary">
                    Start shopping <ArrowRight aria-hidden className="size-4" />
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/register" size="lg" variant="secondary">
                      Create a free account <ArrowRight aria-hidden className="size-4" />
                    </ButtonLink>
                    <ButtonLink
                      href="/shop"
                      size="lg"
                      variant="ghost"
                      className="text-white! ring-1 ring-white/40 hover:bg-white/10!"
                    >
                      Browse the shop
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
