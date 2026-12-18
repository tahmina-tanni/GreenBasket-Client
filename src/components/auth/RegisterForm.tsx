"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ImageIcon, Lock, Mail, ShoppingBasket, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { AuthCard, OrDivider } from "@/components/auth/AuthCard";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { FormField, PasswordField } from "@/components/ui/FormField";
import { useRedirectWhenAuthenticated } from "@/hooks/useRedirectWhenAuthenticated";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { postLoginPath, safeRedirectPath } from "@/lib/auth/redirect";
import { cn } from "@/lib/cn";
import { passwordRules, registerSchema, type RegisterValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/AuthProvider";
import type { User } from "@/types/user";

const ROLE_OPTIONS = [
  {
    value: "customer",
    title: "Normal User",
    text: "Shop groceries and track deliveries",
    Icon: ShoppingBasket,
  },
  {
    value: "manager",
    title: "Store Manager",
    text: "Manage a store, products and orders",
    Icon: Store,
  },
] as const;

const FIELD_NAMES = ["name", "email", "photoURL", "password", "role"] as const;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirectPath(searchParams.get("redirect"));
  const { register: createAccount } = useAuth();
  useRedirectWhenAuthenticated(redirect);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", photoURL: "", password: "", role: "customer" },
  });

  const password = useWatch({ control, name: "password" }) ?? "";
  const role = useWatch({ control, name: "role" });

  const onSubmit = async (values: RegisterValues) => {
    try {
      await createAccount(values);
      toast.success("Account created! Please sign in.");
      const params = new URLSearchParams({ email: values.email });
      if (redirect) params.set("redirect", redirect);
      router.push(`/login?${params.toString()}`);
    } catch (error) {
      // Show server-side field errors next to the matching inputs.
      if (error instanceof ApiError) {
        error.details.forEach((detail) => {
          const field = FIELD_NAMES.find((name) => name === detail.path);
          if (field) setError(field, { message: detail.message });
        });
        if (error.status === 409) setError("email", { message: error.message });
      }
      toast.error(getErrorMessage(error, "Registration failed. Please try again."));
    }
  };

  const onGoogleSuccess = (user: User) => {
    toast.success(`Welcome to GreenBasket, ${user.name.split(" ")[0]}!`);
    router.replace(postLoginPath(user.role, redirect));
  };

  return (
    <AuthCard
      title="Create your account"
      description="Join GreenBasket to shop fresh groceries or run your store."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
            className="font-semibold text-brand-700 hover:underline"
          >
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">I want to join as</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map(({ value, title, text, Icon }) => (
              <label
                key={value}
                className={cn(
                  "relative flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 transition",
                  "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100",
                  role === value
                    ? "border-brand-500 bg-brand-50"
                    : "border-line hover:border-brand-300",
                )}
              >
                <input type="radio" value={value} className="sr-only" {...register("role")} />
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
                <span>
                  <span className="block text-sm font-bold">{title}</span>
                  <span className="block text-xs leading-5 text-muted">{text}</span>
                </span>
                {role === value && (
                  <Check aria-hidden className="absolute right-3 top-3 size-4 text-brand-600" />
                )}
              </label>
            ))}
          </div>
          {errors.role?.message && (
            <p role="alert" className="mt-1.5 text-sm text-red-600">
              {errors.role.message}
            </p>
          )}
        </fieldset>

        <FormField
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          icon={<UserRound className="size-4" />}
          error={errors.name?.message}
          {...register("name")}
        />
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
        <FormField
          label="Photo URL"
          type="url"
          inputMode="url"
          placeholder="https://… (optional)"
          icon={<ImageIcon className="size-4" />}
          error={errors.photoURL?.message}
          {...register("photoURL")}
        />
        <div className="space-y-2.5">
          <PasswordField
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            icon={<Lock className="size-4" />}
            error={errors.password?.message}
            {...register("password")}
          />
          <ul
            className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
            aria-label="Password requirements"
          >
            {passwordRules.map((rule) => {
              const met = rule.test(password);
              return (
                <li
                  key={rule.label}
                  className={cn(
                    "flex items-center gap-1.5 text-xs font-medium",
                    met ? "text-brand-700" : "text-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded-full",
                      met ? "bg-brand-600 text-white" : "bg-line",
                    )}
                  >
                    {met && <Check aria-hidden className="size-3" />}
                  </span>
                  {rule.label}
                  <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          loadingText="Creating account…"
        >
          Register
        </Button>
      </form>

      <OrDivider />
      <GoogleSignInButton text="signup_with" role={role} onSuccess={onGoogleSuccess} />
    </AuthCard>
  );
}
