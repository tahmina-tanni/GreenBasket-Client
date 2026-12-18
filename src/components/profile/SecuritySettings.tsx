"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Lock, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/FormField";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/AuthProvider";
import { authService } from "@/services/auth.service";
import type { User } from "@/types/user";

export function SecuritySettings({ user }: { user: User }) {
  const router = useRouter();
  const { logoutAllDevices } = useAuth();
  const [signingOutAll, setSigningOutAll] = useState(false);
  // Google-only accounts have no password yet and may set one without a current password.
  const hasPassword = user.authProviders.includes("credentials");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    if (hasPassword && !values.currentPassword) {
      setError("currentPassword", { message: "Current password is required" });
      return;
    }
    try {
      const { message } = await authService.changePassword(
        hasPassword ? values.currentPassword : undefined,
        values.newPassword,
      );
      reset();
      toast.success(message);
    } catch (error) {
      if (error instanceof ApiError) {
        error.details.forEach((detail) => {
          if (detail.path === "currentPassword" || detail.path === "newPassword") {
            setError(detail.path, { message: detail.message });
          }
        });
      }
      toast.error(getErrorMessage(error, "Could not change your password."));
    }
  };

  const handleSignOutEverywhere = async () => {
    setSigningOutAll(true);
    try {
      await logoutAllDevices();
      toast.success("Signed out from all devices.");
      router.replace("/login");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSigningOutAll(false);
    }
  };

  return (
    <section
      className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8"
      aria-labelledby="security-heading"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          <KeyRound aria-hidden className="size-5" />
        </span>
        <div>
          <h2 id="security-heading" className="font-sans text-lg font-bold">
            {hasPassword ? "Change password" : "Set a password"}
          </h2>
          <p className="text-sm text-muted">Other devices are signed out after a change.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        {hasPassword && (
          <PasswordField
            label="Current password"
            autoComplete="current-password"
            icon={<Lock className="size-4" />}
            error={errors.currentPassword?.message}
            {...register("currentPassword")}
          />
        )}
        <PasswordField
          label="New password"
          autoComplete="new-password"
          hint="At least 6 characters with an uppercase and a lowercase letter."
          icon={<Lock className="size-4" />}
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          icon={<Lock className="size-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" fullWidth loading={isSubmitting} loadingText="Updating…">
          {hasPassword ? "Update password" : "Set password"}
        </Button>
      </form>

      <div className="mt-8 border-t border-line pt-6">
        <h3 className="font-sans text-sm font-bold">Active sessions</h3>
        <p className="mt-1 text-sm text-muted">
          Signed in somewhere you don&apos;t recognise? End every session, including this one.
        </p>
        <Button
          variant="outline"
          className="mt-4 text-red-600"
          loading={signingOutAll}
          loadingText="Signing out…"
          onClick={handleSignOutEverywhere}
        >
          <LogOut aria-hidden className="size-4" /> Sign out of all devices
        </Button>
      </div>
    </section>
  );
}
