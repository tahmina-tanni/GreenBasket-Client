import { appConfig } from "@/lib/config";
import type { ApiErrorDetail, ApiFailure, ApiSuccess } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details: ApiErrorDetail[];

  constructor(status: number, message: string, code?: string, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** A readable message for any thrown value, for toasts and inline alerts. */
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
) => (error instanceof ApiError || error instanceof Error ? error.message || fallback : fallback);

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  /** Do not try to refresh the session on 401 (used by the auth endpoints themselves). */
  skipAuthRefresh?: boolean;
}

/** Endpoints whose 401 means "bad credentials", not "access token expired". */
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/google",
  "/auth/logout",
];

type SessionListener = () => void;
const sessionExpiredListeners = new Set<SessionListener>();

/** Called when the session cannot be refreshed any more (the user must sign in again). */
export const onSessionExpired = (listener: SessionListener) => {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
};

const send = (path: string, { method = "GET", body, signal }: RequestOptions) => {
  // For a file upload the browser sets the multipart Content-Type (with its boundary) itself.
  const isForm = body instanceof FormData;
  return fetch(`${appConfig.apiBaseUrl}${path}`, {
    method,
    signal,
    credentials: "include",
    cache: "no-store",
    headers: body === undefined || isForm ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
};

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/**
 * One refresh at a time: concurrent 401s wait for the same refresh call instead of
 * each rotating the refresh token.
 */
let refreshInFlight: Promise<boolean> | null = null;

export const refreshSession = (): Promise<boolean> => {
  refreshInFlight ??= send("/auth/refresh", { method: "POST" })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccess<T>> {
  let response: Response;
  try {
    response = await send(path, options);

    const mayRefresh = !options.skipAuthRefresh && !NO_REFRESH_PATHS.includes(path);
    if (response.status === 401 && mayRefresh) {
      if (await refreshSession()) {
        response = await send(path, options);
      } else {
        sessionExpiredListeners.forEach((listener) => listener());
      }
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      0,
      "Unable to reach GreenBasket. Check your connection and try again.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await parseBody(response)) as ApiSuccess<T> | ApiFailure | undefined;

  if (!response.ok || !payload || payload.success !== true) {
    const failure = payload && payload.success === false ? payload : undefined;
    throw new ApiError(
      response.status,
      failure?.message ??
        (response.status >= 500
          ? "The server is having trouble right now. Please try again shortly."
          : "Request failed. Please try again."),
      failure?.code,
      failure?.details,
    );
  }

  return payload;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
