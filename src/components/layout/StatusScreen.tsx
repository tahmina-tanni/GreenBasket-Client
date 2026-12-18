import { Logo } from "@/components/ui/Logo";

/** Full-page layout shared by the 404 and error screens. */
export function StatusScreen({
  code,
  title,
  description,
  actions,
}: {
  code: string;
  title: string;
  description: string;
  actions: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-5 py-5 sm:px-10">
        <Logo />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-20">
        <div className="max-w-xl animate-fade-up text-center">
          <p className="font-display text-7xl font-semibold text-brand-200 sm:text-8xl">{code}</p>
          <h1 className="mt-4 text-3xl font-semibold text-brand-950 sm:text-4xl">{title}</h1>
          <p className="mt-3 text-lg text-muted">{description}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
        </div>
      </main>
    </div>
  );
}
