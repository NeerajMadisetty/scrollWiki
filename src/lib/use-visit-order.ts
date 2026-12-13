"use client";

import { useSyncExternalStore } from "react";

import { getVisitOrder } from "./visit-order";

const noopSubscribe = () => () => {};
let cache: { key: string; order: string[] } | null = null;

/**
 * This visit's shuffled order of `slugs`, or null while rendering on the server
 * and during hydration (the order lives in sessionStorage).
 */
export function useVisitOrder(slugs: string[]): string[] | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const key = slugs.join("\n");
      if (cache?.key !== key) cache = { key, order: getVisitOrder(slugs) };
      return cache.order;
    },
    () => null,
  );
}
