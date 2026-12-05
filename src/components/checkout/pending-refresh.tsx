"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function PendingRefresh() {
  const router = useRouter();
  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= 30) window.clearInterval(timer);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}
