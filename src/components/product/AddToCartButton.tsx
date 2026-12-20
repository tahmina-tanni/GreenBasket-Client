"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/api/client";
import { loginPathWithRedirect } from "@/lib/auth/redirect";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import type { Product } from "@/types/catalog";

/**
 * Adds an available product to the authenticated customer's server-side cart.
 * Guests are sent to login with a return path; managers/admins cannot use customer actions.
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
  compact?: boolean;
}) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const soldOut = product.availability === "out_of_stock";

  const onClick = async () => {
    if (!user) {
      const target = pathname.startsWith("/products/") ? pathname : `/products/${product.id}`;
      router.push(loginPathWithRedirect(target));
      return;
    }
    if (user.role !== "customer") {
      toast.error("Customer account required", {
        description: "Please sign in with a customer account to shop.",
      });
      return;
    }

    setPending(true);
    try {
      await addItem(product.id, 1);
      toast.success("Added to cart", { description: product.name });
    } catch (error) {
      toast.error("Could not add to cart", { description: getErrorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  const label = soldOut ? "Out of stock" : pending ? "Adding..." : "Add to cart";

  return (
    <Button
      size={size}
      variant={compact ? "secondary" : "primary"}
      fullWidth={fullWidth}
      disabled={soldOut || pending}
      onClick={() => void onClick()}
      aria-label={compact ? `${label}: ${product.name}` : undefined}
      className={compact ? "size-10 shrink-0 px-0!" : undefined}
    >
      <ShoppingCart aria-hidden className={cn("shrink-0", compact ? "size-[18px]" : "size-4")} />
      {!compact && label}
    </Button>
  );
}
