export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6fbf7] px-6 text-[#163020]">
      <div className="max-w-2xl rounded-3xl border border-[#d7e7da] bg-white p-10 text-center shadow-sm">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#2f7d4f]">
          GreenBasket
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Smart Grocery Marketplace</h1>
        <p className="mt-4 text-base leading-7 text-[#4f6a58]">
          Project foundation is initialized. Public marketplace, dashboards, authentication, cart,
          payments, and AI assistant features will be implemented in upcoming approved phases.
        </p>
      </div>
    </main>
  );
}
