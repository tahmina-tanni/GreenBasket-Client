import { ShoppingBasket, Store, Truck, UserRound } from "lucide-react";
import { HomeActions } from "@/components/auth/HomeActions";

const STEPS = [
  {
    Icon: UserRound,
    title: "Create your account",
    text: "Sign up as a customer to shop, or as a store manager to sell your groceries.",
  },
  {
    Icon: Store,
    title: "Browse local stores",
    text: "Explore grocery stores near you and add fresh products to your basket.",
  },
  {
    Icon: ShoppingBasket,
    title: "Check out your way",
    text: "Pay online or choose cash on delivery. Totals are calculated for you.",
  },
  {
    Icon: Truck,
    title: "Track your delivery",
    text: "Follow every order from confirmation to your doorstep.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-[28rem] rounded-full bg-brand-200/50 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-citrus-300/30 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-card">
              <span className="size-2 rounded-full bg-brand-500" /> Smart grocery marketplace
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] text-brand-950 sm:text-6xl">
              Fresh groceries from local stores, delivered to your door.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              GreenBasket brings neighbourhood grocery stores online. Customers order in minutes,
              store managers run products and orders in one place, and every delivery is tracked end
              to end.
            </p>
            <div className="mt-10">
              <HomeActions />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white" aria-labelledby="how-it-works">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="how-it-works" className="text-3xl font-semibold text-brand-950 sm:text-4xl">
              How GreenBasket works
            </h2>
            <p className="mt-3 text-muted">From your first sign-up to groceries at your door.</p>
          </div>
          <ol className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ Icon, title, text }, index) => (
              <li
                key={title}
                className="flex h-full flex-col rounded-3xl border border-line bg-cream p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card"
              >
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
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
