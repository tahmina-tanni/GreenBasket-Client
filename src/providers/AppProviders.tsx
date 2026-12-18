"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "./AuthProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-center" richColors closeButton duration={4000} />
    </AuthProvider>
  );
}
