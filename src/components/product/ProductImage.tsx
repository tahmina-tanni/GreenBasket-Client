"use client";

import Image from "next/image";
import { useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Shown whole (object-contain) so packshots and cut-out photos are never cropped.
 * Product photos come from Cloudinary (already resized and compressed there) or other https
 * hosts a manager entered, so they are not passed through the Next.js image optimizer:
 * that would turn this site into an open image proxy for arbitrary hosts.
 */
export function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex size-full items-center justify-center bg-gradient-to-br from-brand-50 to-citrus-100 text-brand-300",
          className,
        )}
      >
        <ShoppingBasket aria-hidden className="size-1/3" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={cn("object-contain p-[7%]", className)}
    />
  );
}
