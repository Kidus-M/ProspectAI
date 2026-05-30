"use client";

import { useEffect, useState } from "react";

type CacheRecord<T> = {
  data: T;
  timestamp: number;
};

type CachedFetchState<T> = {
  data?: T;
  error?: string;
  loading: boolean;
  refreshing: boolean;
};

const memoryCache = new Map<string, CacheRecord<unknown>>();
const DEFAULT_MAX_AGE = 60_000;

export function useCachedFetch<T>(key: string | null, initialData?: T, maxAge = DEFAULT_MAX_AGE) {
  const [state, setState] = useState<CachedFetchState<T>>({
    data: initialData,
    loading: Boolean(key),
    refreshing: false
  });

  useEffect(() => {
    if (!key) {
      setState({ data: initialData, loading: false, refreshing: false });
      return;
    }

    let active = true;
    const cached = readCache<T>(key, maxAge);

    if (cached) {
      setState({ data: cached, loading: false, refreshing: true });
    } else {
      setState((current) => ({ ...current, loading: true, refreshing: false, error: undefined }));
    }

    fetch(key)
      .then(async (response) => {
        if (!response.ok) throw new Error("Request failed.");
        return (await response.json()) as T;
      })
      .then((data) => {
        writeCache(key, data);
        if (active) setState({ data, loading: false, refreshing: false });
      })
      .catch((error) => {
        if (!active) return;
        setState((current) => ({
          ...current,
          error: error instanceof Error ? error.message : "Request failed.",
          loading: false,
          refreshing: false
        }));
      });

    return () => {
      active = false;
    };
  }, [key, maxAge]);

  return state;
}

export function invalidateCachedFetch(prefix?: string) {
  Array.from(memoryCache.keys()).forEach((key) => {
    if (!prefix || key.startsWith(prefix)) memoryCache.delete(key);
  });

  if (typeof window === "undefined") return;
  Object.keys(window.sessionStorage).forEach((key) => {
    if (key.startsWith("kayiko:fetch:") && (!prefix || key.slice("kayiko:fetch:".length).startsWith(prefix))) {
      window.sessionStorage.removeItem(key);
    }
  });
}

function readCache<T>(key: string, maxAge: number) {
  const memory = memoryCache.get(key) as CacheRecord<T> | undefined;
  if (memory && Date.now() - memory.timestamp < maxAge) return memory.data;

  if (typeof window === "undefined") return undefined;

  try {
    const raw = window.sessionStorage.getItem(storageKey(key));
    if (!raw) return undefined;
    const record = JSON.parse(raw) as CacheRecord<T>;
    if (Date.now() - record.timestamp >= maxAge) return undefined;
    memoryCache.set(key, record);
    return record.data;
  } catch {
    return undefined;
  }
}

function writeCache<T>(key: string, data: T) {
  const record = { data, timestamp: Date.now() };
  memoryCache.set(key, record);

  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(storageKey(key), JSON.stringify(record));
  } catch {
    // Session storage is best effort; memory cache still helps in this tab.
  }
}

function storageKey(key: string) {
  return `kayiko:fetch:${key}`;
}
