"use client";

import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { loginPathWithRedirect } from "@/lib/auth/redirect";
import { useAuth } from "@/providers/AuthProvider";
import type { Product } from "@/types/catalog";

/**
 * Add to Cart integration point. The cart API is not part of this release, so the button
 * does not pretend to add anything: guests are sent to sign in (and back to this product),
 * signed-in shoppers are told the cart is coming. When the cart API exists, replace
 * `handleSignedIn` with the cart service call and the navbar count update.
 */
export function AddToCartButton({
  product,
  size = "sm",
  fullWidth,
  compact = false,
}: {
  product: Pick<Product, "id" | "name" | "availability">;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  /** Icon-only button for dense product cards. */
  compact?: boolean;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const soldOut = product.availability === "out_of_stock";

  const handleSignedIn = () => {
    toast.info("Your cart is coming soon", {
      description: `We'll let you add ${product.name} to your cart in the next update.`,
    });
  };

  const onClick = () => {
    if (!user) {
      const target = pathname.startsWith("/products/") ? pathname : `/products/${product.id}`;
      router.push(loginPathWithRedirect(target));
      return;
    }
    handleSignedIn();
  };

  const label = soldOut ? "Out of stock" : "Add to cart";

  return (
    <Button
      size={size}
      variant={compact ? "secondary" : "primary"}
      fullWidth={fullWidth}
      disabled={soldOut}
      onClick={onClick}
      aria-label={compact ? `${label}: ${product.name}` : undefined}
      className={compact ? "size-10 shrink-0 px-0!" : undefined}
    >
      <ShoppingCart aria-hidden className={cn("shrink-0", compact ? "size-[18px]" : "size-4")} />
      {!compact && label}
    </Button>
  );
}
