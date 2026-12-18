"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { ApiError, getErrorMessage } from "@/lib/api/client";

interface Settled<T> {
  key: string;
  data?: T;
  error?: string;
  /** HTTP status of a failed request (0 = network error). */
  status?: number;
}

/**
 * Fetches data for a key (e.g. the shop's query string). Changing the key cancels the
 * previous request, so a slow old response can never overwrite a newer one.
 * `loading` is derived from whether the latest key has settled yet.
 */
export function useApiQuery<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const requestKey = `${key}#${attempt}`;

  const run = useEffectEvent((signal: AbortSignal) => fetcher(signal));

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal).then(
      (data) => setSettled({ key: requestKey, data }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({
          key: requestKey,
          error: getErrorMessage(error),
          status: error instanceof ApiError ? error.status : undefined,
        });
      },
    );
    return () => controller.abort();
  }, [requestKey]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const current = settled?.key === requestKey ? settled : null;

  return {
    data: current?.data,
    error: current?.error,
    errorStatus: current?.status,
    loading: current === null,
    retry,
  };
}
