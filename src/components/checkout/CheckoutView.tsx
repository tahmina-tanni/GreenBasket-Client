"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { getErrorMessage } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { orderService, paymentService } from "@/services/commerce.service";
import type { PaymentMethod } from "@/types/commerce";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(60),
  contactNumber: z
    .string()
    .trim()
    .min(7, "Enter a valid contact number")
    .max(20)
    .regex(/^[0-9+()\-\s]+$/, "Use digits, +, -, spaces or parentheses only"),
  address: z.string().trim().min(10, "Enter a complete delivery address").max(300),
  paymentMethod: z.enum(["cod", "sslcommerz", "stripe"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutView() {
  const router = useRouter();
  const { user, status } = useAuth();
  const { cart, loading, error: cartError, refresh } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const optionsQuery = useApiQuery("payment-options", (signal) =>
    paymentService.options({ signal }),
  );
  const options = optionsQuery.data?.data.methods;

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", contactNumber: "", address: "", paymentMethod: "cod" },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      customerName: user.name || "",
      contactNumber: user.phone || "",
      address: user.address || "",
      paymentMethod: "cod",
    });
  }, [user, form]);

  useEffect(() => {
    const selected = form.getValues("paymentMethod");
    if (selected === "stripe" && options?.stripe === false) {
      form.setValue("paymentMethod", "cod");
    }
    if (selected === "sslcommerz" && options?.sslcommerz === false) {
      form.setValue("paymentMethod", "cod");
    }
  }, [form, options?.sslcommerz, options?.stripe]);

  if (status === "loading" || (loading && !cart)) {
    return (
      <div
        className="h-96 animate-pulse rounded-3xl bg-brand-100/50"
        aria-label="Loading checkout"
      />
    );
  }

  if (!user || user.role !== "customer") {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold">Customer sign-in required</h1>
        <p className="mt-2 text-muted">Please sign in with a customer account to check out.</p>
        <ButtonLink href="/login?redirect=/checkout" className="mt-5">
          Sign in
        </ButtonLink>
      </div>
    );
  }

  if (cartError && !cart) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-semibold text-red-800">We could not load your cart</h1>
        <p className="mt-1 text-sm text-red-700">{cartError}</p>
        <Button onClick={() => void refresh()} variant="outline" className="mt-4">
          Try again
        </Button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-brand-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add groceries before proceeding to checkout.</p>
        <ButtonLink href="/shop" className="mt-6">
          Browse the shop
        </ButtonLink>
      </div>
    );
  }

  const summary = cart.summary;
  const onSubmit = form.handleSubmit(async (values) => {
    if (submitting) return;
    if (summary.hasIssues) {
      toast.error("Please review your cart before checkout");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await orderService.checkout({
        deliveryInfo: {
          customerName: values.customerName,
          contactNumber: values.contactNumber,
          address: values.address,
        },
        paymentMethod: values.paymentMethod as PaymentMethod,
      });
      await refresh();
      if (data.checkout.nextAction === "redirect") {
        window.location.assign(data.checkout.gatewayUrl);
        return;
      }
      toast.success("Order placed successfully", { description: data.order.orderNumber });
      router.push(`/orders/${data.order.id}?placed=1`);
    } catch (caught) {
      toast.error("Checkout failed", { description: getErrorMessage(caught) });
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-1 text-sm text-muted">Confirm where we should deliver your groceries.</p>

        <div className="mt-6 grid gap-5">
          <label className="grid gap-2 text-sm font-semibold">
            Customer name
            <input
              {...form.register("customerName")}
              autoComplete="name"
              className="h-11 rounded-xl border border-line px-4 font-normal outline-none focus:border-brand-400"
            />
            {form.formState.errors.customerName && (
              <span className="text-xs text-red-600">
                {form.formState.errors.customerName.message}
              </span>
            )}
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            Contact number
            <input
              {...form.register("contactNumber")}
              autoComplete="tel"
              className="h-11 rounded-xl border border-line px-4 font-normal outline-none focus:border-brand-400"
            />
            {form.formState.errors.contactNumber && (
              <span className="text-xs text-red-600">
                {form.formState.errors.contactNumber.message}
              </span>
            )}
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            Delivery address
            <textarea
              {...form.register("address")}
              rows={3}
              autoComplete="street-address"
              className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-brand-400"
            />
            {form.formState.errors.address && (
              <span className="text-xs text-red-600">{form.formState.errors.address.message}</span>
            )}
          </label>
        </div>

        <fieldset className="mt-7">
          <legend className="text-sm font-semibold">Payment method</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
              <input
                type="radio"
                value="cod"
                disabled={submitting}
                {...form.register("paymentMethod")}
                className="mt-1"
              />
              <span>
                <span className="block font-semibold">Cash on Delivery</span>
                <span className="block text-xs text-muted">Pay when your groceries arrive.</span>
              </span>
            </label>
            {options?.sslcommerz && (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                <input
                  type="radio"
                  value="sslcommerz"
                  disabled={submitting}
                  {...form.register("paymentMethod")}
                  className="mt-1"
                />
                <span>
                  <span className="block font-semibold">SSLCommerz</span>
                  <span className="block text-xs text-muted">Pay with the configured gateway.</span>
                </span>
              </label>
            )}
            {options?.stripe && (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                <input
                  type="radio"
                  value="stripe"
                  disabled={submitting}
                  {...form.register("paymentMethod")}
                  className="mt-1"
                />
                <span>
                  <span className="block font-semibold">Stripe (Test Mode)</span>
                  <span className="block text-xs text-muted">
                    Secure test card checkout; no real payment is taken.
                  </span>
                </span>
              </label>
            )}
          </div>
          {optionsQuery.loading && (
            <p className="mt-3 text-xs text-muted">Checking online payment options…</p>
          )}
          {optionsQuery.error && (
            <p className="mt-3 text-xs text-amber-700">
              Online payment availability could not be loaded. Cash on Delivery is still available.
            </p>
          )}
          {options && !options.sslcommerz && !options.stripe && (
            <p className="mt-3 text-xs text-muted">
              Online payments are not configured right now. Cash on Delivery remains available.
            </p>
          )}
          {form.formState.errors.paymentMethod && (
            <p className="mt-3 text-xs text-red-600">
              {form.formState.errors.paymentMethod.message}
            </p>
          )}
        </fieldset>
      </section>

      <aside className="h-fit rounded-3xl border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-xl font-semibold">Order summary</h2>
        <p className="mt-1 text-sm text-muted">{cart.store?.name ?? "Your store"}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {cart.items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                {item.product?.name ?? "Product"} × {item.quantity}
              </span>
              <span>{formatMoney(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatMoney(summary.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Discount</dt>
            <dd className="text-brand-700">−{formatMoney(summary.discount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{formatMoney(summary.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between text-base font-bold">
            <dt>Total payable</dt>
            <dd>{formatMoney(summary.total)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted">
          The server recalculates the final amount before placing the order.
        </p>
        {summary.hasIssues && (
          <p className="mt-3 text-xs font-semibold text-red-600">
            Resolve unavailable cart items before checkout.
          </p>
        )}
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitting}
          loadingText="Placing order..."
          className="mt-5"
        >
          Place order
        </Button>
        <Link
          href="/cart"
          className="mt-4 block text-center text-sm font-semibold text-brand-700 hover:underline"
        >
          Back to cart
        </Link>
      </aside>
    </form>
  );
}
