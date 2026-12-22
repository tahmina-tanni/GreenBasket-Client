"use client";

import { CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/providers/AuthProvider";
import { ROLE_LABELS } from "@/types/user";
import { AccessSummary } from "./AccessSummary";
import { CustomerOverview } from "./CustomerOverview";
import { AdminOverview, ManagerOverview } from "./SalesOverview";

const formatDate = (iso?: string) =>
  iso ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(iso)) : "—";

export function DashboardOverview() {
  const { user } = useAuth();
  if (!user) return null;

  const overview = {
    admin: <AdminOverview />,
    manager: <ManagerOverview />,
    customer: <CustomerOverview />,
  }[user.role];

  const details = [
    { Icon: Mail, label: "Email", value: user.email },
    { Icon: Phone, label: "Phone", value: user.phone || "Not added" },
    { Icon: MapPin, label: "Address", value: user.address || "Not added" },
    { Icon: CalendarDays, label: "Member since", value: formatDate(user.createdAt) },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-brand-800 p-6 text-white sm:p-10">
        <div
          aria-hidden
          className="absolute -right-16 -top-16 size-64 rounded-full bg-brand-600/50 blur-2xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar
            name={user.name}
            src={user.photoURL}
            className="size-20 text-2xl ring-4 ring-white/20"
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-citrus-300">
              {ROLE_LABELS[user.role]}
            </p>
            <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
              Welcome, {user.name.split(" ")[0]}
            </h1>
            <p className="mt-2 text-brand-100">
              Last signed in {user.lastLoginAt ? formatDate(user.lastLoginAt) : "just now"}.
            </p>
          </div>
        </div>
      </section>

      {overview}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          className="rounded-3xl border border-line bg-white p-6 shadow-card"
          aria-labelledby="account-heading"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="account-heading" className="font-sans text-lg font-bold">
              Account details
            </h2>
            <ButtonLink href="/dashboard/profile" variant="outline" size="sm">
              Edit profile
            </ButtonLink>
          </div>
          <dl className="mt-5 divide-y divide-line">
            {details.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 py-3">
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <dt className="w-32 shrink-0 text-sm text-muted">{label}</dt>
                <dd className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <AccessSummary role={user.role} />
      </div>
    </div>
  );
}
