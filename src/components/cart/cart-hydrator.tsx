"use client";

import { useEffect } from "react";
import { cartSettings } from "@/config/shop";
import { useCartStore } from "@/lib/cart/store";

export function CartHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    useCartStore.setState({ hydrated: true });
    const listener = (event: StorageEvent) => {
      if (event.key === cartSettings.storageKey) {
        void useCartStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  return null;
}
