"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { AuthProvider } from "./AuthProvider";
import { CartProvider } from "./CartProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {/* "user": motion is reduced automatically when the OS asks for reduced motion. */}
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <Toaster position="top-center" richColors closeButton duration={4000} />
      </CartProvider>
    </AuthProvider>
  );
}
