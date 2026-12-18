/**
 * Public, non-secret client configuration. Only NEXT_PUBLIC_* values are available in the
 * browser; secrets (JWT, database, Google client secret, payment keys) live on the server only.
 */
const clean = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed && !trimmed.startsWith("replace_with_") ? trimmed : undefined;
};

export const appConfig = {
  name: clean(process.env.NEXT_PUBLIC_APP_NAME) ?? "GreenBasket",
  /** Same-origin path by default: requests are proxied to the API by next.config.ts rewrites. */
  apiBaseUrl: (clean(process.env.NEXT_PUBLIC_API_BASE_URL) ?? "/api/v1").replace(/\/+$/, ""),
  googleClientId: clean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID),
} as const;
