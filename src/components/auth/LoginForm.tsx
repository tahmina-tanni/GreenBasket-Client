"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { AuthCard, OrDivider } from "@/components/auth/AuthCard";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { FormField, PasswordField } from "@/components/ui/FormField";
import { useRedirectWhenAuthenticated } from "@/hooks/useRedirectWhenAuthenticated";
import { getErrorMessage } from "@/lib/api/client";
import { postLoginPath, safeRedirectPath } from "@/lib/auth/redirect";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/AuthProvider";
import type { User } from "@/types/user";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirectPath(searchParams.get("redirect"));
  const { login } = useAuth();
  useRedirectWhenAuthenticated(redirect);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: searchParams.get("email") ?? "", password: "" },
  });

  const goToDestination = (user: User) => {
    toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
    router.replace(postLoginPath(user.role, redirect));
  };

  const onSubmit = async (values: LoginValues) => {
    try {
      goToDestination(await login(values));
    } catch (error) {
      toast.error(getErrorMessage(error, "Sign-in failed. Please try again."));
    }
  };

  const registerHref = redirect
    ? `/register?redirect=${encodeURIComponent(redirect)}`
    : "/register";

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to continue shopping and manage your orders."
      footer={
        <>
          New to GreenBasket?{" "}
          <Link href={registerHref} className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {redirect && (
        <p className="mb-6 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Please sign in to continue to the page you requested.
        </p>
      )}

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
        <div className="space-y-2">
          <PasswordField
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            icon={<Lock className="size-4" />}
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} loadingText="Signing in…">
          Login
        </Button>
      </form>

      <OrDivider />
      <GoogleSignInButton text="signin_with" onSuccess={goToDestination} />
    </AuthCard>
  );
}
