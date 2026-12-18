"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Mail, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation/auth";
import { authService } from "@/services/auth.service";

type Outcome = { kind: "sent"; message: string } | { kind: "unavailable"; message: string };

export function ForgotPasswordForm() {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    try {
      const { message } = await authService.forgotPassword(email);
      setOutcome({ kind: "sent", message });
    } catch (error) {
      if (error instanceof ApiError && error.status === 503) {
        setOutcome({ kind: "unavailable", message: error.message });
        return;
      }
      toast.error(getErrorMessage(error));
    }
  };

  const backToLogin = (
    <Link href="/login" className="font-semibold text-brand-700 hover:underline">
      Back to login
    </Link>
  );

  if (outcome) {
    const sent = outcome.kind === "sent";
    const Icon = sent ? MailCheck : CircleAlert;
    return (
      <AuthCard
        title={sent ? "Check your inbox" : "Reset unavailable"}
        description={outcome.message}
        footer={backToLogin}
      >
        <div
          className={
            sent
              ? "flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800"
              : "flex items-start gap-3 rounded-2xl border border-citrus-300 bg-citrus-100 p-4 text-sm text-citrus-700"
          }
        >
          <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>
            {sent
              ? "The link expires soon and can only be used once. Didn't get it? Check spam, or try again."
              : "Email delivery is not set up for this environment, so no reset email can be sent."}
          </p>
        </div>
        <ButtonLink href="/login" variant="outline" fullWidth className="mt-6">
          Return to login
        </ButtonLink>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your account email and we'll send you a link to reset it."
      footer={backToLogin}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          icon={<Mail className="size-4" />}
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} loadingText="Sending…">
          Send reset link
        </Button>
      </form>
    </AuthCard>
  );
}
