"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/FormField";
import { getErrorMessage } from "@/lib/api/client";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/AuthProvider";
import { authService } from "@/services/auth.service";

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const tokenLooksValid = /^[a-f0-9]{64}$/.test(token);
  const { reload } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async ({ password }: ResetPasswordValues) => {
    try {
      const { message } = await authService.resetPassword(token, password);
      toast.success(message);
      // Every session was signed out by the reset.
      await reload();
      router.replace("/login");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not reset your password."));
    }
  };

  if (!tokenLooksValid) {
    return (
      <AuthCard
        title="Invalid reset link"
        description="This password reset link is incomplete or malformed. Request a new one."
      >
        <ButtonLink href="/forgot-password" fullWidth size="lg">
          Request a new link
        </ButtonLink>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Your new password must be different from the old one."
      footer={
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <PasswordField
          label="New password"
          autoComplete="new-password"
          hint="At least 6 characters with an uppercase and a lowercase letter."
          icon={<Lock className="size-4" />}
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          icon={<Lock className="size-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} loadingText="Updating…">
          Reset password
        </Button>
      </form>
    </AuthCard>
  );
}
