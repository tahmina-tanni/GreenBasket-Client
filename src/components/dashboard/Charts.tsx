"use client";

import { useState } from "react";
import { dayLabel, niceMax, percentOf } from "@/lib/chart";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import type { RevenueDay } from "@/types/dashboard";

/** How many records are in each status: one colour, because the labels carry the identity. */
export function StatusBreakdown({ rows }: { rows: { label: string; count: number }[] }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const max = Math.max(...rows.map((row) => row.count), 1);
  if (total === 0) return <p className="text-sm text-muted">Nothing to show yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${row.count} of ${total}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink">{row.label}</span>
            <span className="tabular-nums text-muted">
              <strong className="font-bold text-ink">{row.count.toLocaleString("en")}</strong>{" "}
              <span className="inline-block w-10 text-right">{percentOf(row.count, total)}%</span>
            </span>
          </div>
          <div aria-hidden className="mt-1.5 h-2 rounded-r-[4px] bg-brand-50">
            {row.count > 0 && (
              <div
                className="h-full rounded-r-[4px] bg-brand-600"
                style={{ width: `${Math.max((row.count / max) * 100, 1)}%` }}
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Daily revenue columns with a value on hover, focus or tap, and the same data as a table. */
export function RevenueChart({ currency, days }: { currency: string; days: RevenueDay[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((day) => day.amount), 0));
  const empty = days.every((day) => day.amount === 0);
  const shown = active === null ? null : days[active];
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

  if (empty) {
    return (
      <p className="flex h-48 items-center justify-center rounded-2xl bg-cream px-4 text-center text-sm text-muted">
        No successful payments in the last {days.length} days.
      </p>
    );
  }

  return (
    <div>
      <p aria-live="polite" className="mb-3 h-5 text-sm text-muted">
        {shown ? (
          <>
            <strong className="text-ink">{formatMoney(shown.amount, currency)}</strong> on{" "}
            {dayLabel(shown.date)} · {shown.payments} payment{shown.payments === 1 ? "" : "s"}
          </>
        ) : (
          "Select a day to see its revenue."
        )}
      </p>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div
          aria-hidden
          className="flex h-48 flex-col justify-between text-right text-xs tabular-nums text-muted"
        >
          <span className="-translate-y-1/2">{compact.format(max)}</span>
          <span>{compact.format(max / 2)}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="relative h-48" onMouseLeave={() => setActive(null)}>
          <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2].map((line) => (
              <div key={line} className="border-t border-line" />
            ))}
          </div>
          <div className="absolute inset-0 flex">
            {days.map((day, index) => (
              <button
                key={day.date}
                type="button"
                aria-label={`${dayLabel(day.date)}: ${formatMoney(day.amount, currency)}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
              >
                <span
                  className={cn(
                    "block w-full max-w-6 rounded-t-[4px] transition-colors",
                    active === index ? "bg-brand-800" : "bg-brand-600",
                  )}
                  style={{ height: `${(day.amount / max) * 100}%` }}
                />
              </button>
            ))}
          </div>
        </div>
        <span />
        <div aria-hidden className="mt-2 flex justify-between text-xs text-muted">
          <span>{dayLabel(days[0].date)}</span>
          <span>{dayLabel(days[Math.floor(days.length / 2)].date)}</span>
          <span>{dayLabel(days[days.length - 1].date)}</span>
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-brand-700">Show as a table</summary>
        <table className="mt-3 w-full text-left">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="py-2 font-semibold">Day</th>
              <th className="py-2 text-right font-semibold">Payments</th>
              <th className="py-2 text-right font-semibold">Revenue</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {days.map((day) => (
              <tr key={day.date} className="border-b border-line last:border-0">
                <td className="py-1.5">{dayLabel(day.date)}</td>
                <td className="py-1.5 text-right">{day.payments}</td>
                <td className="py-1.5 text-right">{formatMoney(day.amount, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
