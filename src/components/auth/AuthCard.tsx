export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md animate-fade-up">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-brand-950 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-muted">{description}</p>
      </div>
      {children}
      {footer && <div className="mt-8 text-center text-sm text-muted">{footer}</div>}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
