"use client";

import { useEffect, useState } from "react";
import type { CartItemInput } from "@/lib/validation/cart";
import type { CartQuote } from "@/types/cart";

type QuoteResponse =
  { ok: true; data: CartQuote } | { ok: false; error: { code: string; message: string } };

export function useCartQuote(lines: CartItemInput[], enabled = true) {
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(lines);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/cart/price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: lines }),
          signal: controller.signal,
        });
        const result = (await response.json()) as QuoteResponse;
        if (!active) return;
        if (!result.ok) throw new Error(result.error.message);
        setQuote(result.data);
      } catch (caught) {
        if (active && !(caught instanceof DOMException && caught.name === "AbortError")) {
          setError(caught instanceof Error ? caught.message : "Could not price your cart");
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, attempt]);

  return { quote, loading, error, retry: () => setAttempt((value) => value + 1) };
}
