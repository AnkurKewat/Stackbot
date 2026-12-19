import { useEffect, useRef, useState } from "react";
import { errorMessage, isAbortError } from "@/lib/api";

interface Settled<T> {
  key: string;
  data: T | undefined;
  error: string | null;
}

/**
 * Fetches whenever `key` changes (or `reload()` is called) and aborts stale requests.
 * `loading` is derived (the latest settled request does not match the current key), so no
 * state is set synchronously inside the effect. Previous data stays available while reloading.
 */
export function useFetch<T>(key: string, fetcher: (signal: AbortSignal) => Promise<T>, enabled = true) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [reloads, setReloads] = useState(0);
  const fetcherRef = useRef(fetcher);
  const fullKey = `${key}#${reloads}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetcherRef
      .current(controller.signal)
      .then((data) => setSettled({ key: fullKey, data, error: null }))
      .catch((err) => {
        if (isAbortError(err)) return;
        setSettled((prev) => ({ key: fullKey, data: prev?.data, error: errorMessage(err) }));
      });
    return () => controller.abort();
  }, [fullKey, enabled]);

  const isCurrent = settled?.key === fullKey;
  return {
    data: settled?.data,
    error: isCurrent ? settled.error : null,
    loading: enabled && !isCurrent,
    reload: () => setReloads((n) => n + 1),
  };
}
