"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { clientEnv } from "@/lib/env.client";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onToken);
  const widgetRef = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  callbackRef.current = onToken;

  useEffect(() => {
    if (!ready || !containerRef.current || !window.turnstile || !clientEnv.turnstileSiteKey) return;
    widgetRef.current = window.turnstile.render(containerRef.current, {
      sitekey: clientEnv.turnstileSiteKey,
      callback: (token) => callbackRef.current(token),
      "expired-callback": () => callbackRef.current(""),
    });
    return () => {
      if (widgetRef.current && window.turnstile) window.turnstile.remove(widgetRef.current);
    };
  }, [ready]);

  if (!clientEnv.turnstileSiteKey) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={containerRef} />
    </>
  );
}
