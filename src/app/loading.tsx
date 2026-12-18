import { LogoMark } from "@/components/ui/Logo";

/** Shown while a route segment loads (including the initial load). */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-5">
      <LogoMark className="size-14 animate-pulse" />
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-brand-100">
        <div className="h-full w-1/2 animate-[loading-bar_1.1s_ease-in-out_infinite] rounded-full bg-brand-600" />
      </div>
      <span className="sr-only">Loading GreenBasket</span>
    </div>
  );
}
