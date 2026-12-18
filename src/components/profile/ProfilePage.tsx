"use client";

import { useAuth } from "@/providers/AuthProvider";
import { ProfileForm } from "./ProfileForm";
import { SecuritySettings } from "./SecuritySettings";

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-brand-950">My Profile</h1>
        <p className="mt-1 text-muted">View and update your personal information.</p>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* Keyed by update time so the form resets to fresh server data after a save. */}
        <ProfileForm key={user.updatedAt} user={user} />
        <SecuritySettings user={user} />
      </div>
    </div>
  );
}
