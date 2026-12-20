"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";
import { getErrorMessage } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";

export function CartView() {
  const { user, status } = useAuth();
  const router = useRouter();
  const { cart, loading, error, refresh, updateQuantity, removeItem, clearCart } = useCart();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  if (status === "loading")
    return (
      <div className="h-72 animate-pulse rounded-3xl bg-brand-100/50" aria-label="Loading cart" />
    );

  if (!user) {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold">Sign in to see your cart</h1>
        <p className="mt-2 text-muted">Your GreenBasket cart is saved to your account.</p>
        <ButtonLink href="/login?redirect=/cart" className="mt-5">
          Sign in
        </ButtonLink>
      </div>
    );
  }

  if (user.role !== "customer") {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold">Customer account required</h1>
        <p className="mt-2 text-muted">The shopping cart is available to customer accounts only.</p>
        <ButtonLink href="/" variant="outline" className="mt-5">
          Back to store
        </ButtonLink>
      </div>
    );
  }

  if (loading && !cart)
    return (
      <div className="h-72 animate-pulse rounded-3xl bg-brand-100/50" aria-label="Loading cart" />
    );

  if (error && !cart) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-xl font-semibold text-red-800">We could not load your cart</h1>
        <p className="mt-1 text-sm text-red-700">{error}</p>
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
        <p className="mt-2 text-muted">
          Add fresh groceries from the shop, then come back to check out.
        </p>
        <ButtonLink href="/shop" className="mt-6">
          Continue shopping
        </ButtonLink>
      </div>
    );
  }

  const summary = cart.summary;
  const changeQuantity = async (productId: string, next: number, max: number) => {
    if (next < 1 || next > max) return;
    setBusyId(productId);
    try {
      await updateQuantity(productId, next);
    } catch (caught) {
      toast.error("Could not update quantity", { description: getErrorMessage(caught) });
    } finally {
      setBusyId(null);
    }
  };
  const remove = async (productId: string) => {
    setBusyId(productId);
    try {
      await removeItem(productId);
      toast.success("Removed from cart");
    } catch (caught) {
      toast.error("Could not remove item", { description: getErrorMessage(caught) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="rounded-3xl border border-line bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">My Cart</h1>
          <Button
            variant="ghost"
            size="sm"
            loading={clearing}
            onClick={async () => {
              setClearing(true);
              try {
                await clearCart();
                toast.success("Cart cleared");
              } catch (caught) {
                toast.error("Could not clear cart", { description: getErrorMessage(caught) });
              } finally {
                setClearing(false);
              }
            }}
          >
            Clear cart
          </Button>
        </div>

        {summary.hasIssues && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Some items are no longer available or exceed current stock. Remove or update them before
            checkout.
          </div>
        )}

        <ul className="divide-y divide-line">
          {cart.items.map((item) => (
            <li
              key={item.productId}
              className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.productId}`}
                className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-brand-50 sm:size-24"
              >
                <ProductImage
                  src={item.product?.image ?? null}
                  alt={item.product?.name ?? "Product"}
                  sizes="6rem"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-semibold hover:text-brand-700"
                >
                  {item.product?.name ?? "Unavailable product"}
                </Link>
                <p className="mt-0.5 text-sm text-muted">
                  {item.store?.name ?? "Store unavailable"}
                  {item.product ? ` · ${item.product.unitQuantity} ${item.product.unit}` : ""}
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-800">
                  {formatMoney(item.product?.finalPrice ?? 0)}
                  {item.product?.discountPrice ? (
                    <span className="ml-2 text-xs font-normal text-muted line-through">
                      {formatMoney(item.product.price)}
                    </span>
                  ) : null}
                </p>
                {!item.available && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    Not available for checkout
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-full border border-line">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.product?.name ?? "product"}`}
                    disabled={busyId === item.productId || item.quantity <= 1}
                    onClick={() =>
                      void changeQuantity(item.productId, item.quantity - 1, item.maxQuantity)
                    }
                    className="inline-flex size-9 items-center justify-center rounded-full disabled:opacity-40"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold" aria-live="polite">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.product?.name ?? "product"}`}
                    disabled={busyId === item.productId || item.quantity >= item.maxQuantity}
                    onClick={() =>
                      void changeQuantity(item.productId, item.quantity + 1, item.maxQuantity)
                    }
                    className="inline-flex size-9 items-center justify-center rounded-full disabled:opacity-40"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.product?.name ?? "product"} from cart`}
                  disabled={busyId === item.productId}
                  onClick={() => void remove(item.productId)}
                  className="inline-flex size-9 items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <aside className="h-fit rounded-3xl border border-line bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-xl font-semibold">Order summary</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Items</dt>
            <dd>{summary.totalQuantity}</dd>
          </div>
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
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
            <dt>Total</dt>
            <dd>{formatMoney(summary.total)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted">Totals are confirmed by the server at checkout.</p>
        <Button
          disabled={summary.hasIssues || summary.isEmpty}
          fullWidth
          className="mt-5"
          onClick={() => router.push("/checkout")}
        >
          Proceed to checkout
        </Button>
        <ButtonLink href="/shop" variant="ghost" fullWidth className="mt-2">
          Continue shopping
        </ButtonLink>
      </aside>
    </div>
  );
}
