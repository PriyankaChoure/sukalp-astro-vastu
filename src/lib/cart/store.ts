"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { cartSettings } from "@/config/shop";
import { normalizeCartItems, parseStoredCart, type CartItemInput } from "@/lib/validation/cart";

interface CartState {
  lines: CartItemInput[];
  hydrated: boolean;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  removeMany: (productIds: readonly string[]) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      hydrated: false,
      add: (productId, quantity = 1) =>
        set({
          lines: normalizeCartItems([...get().lines, { productId, quantity }]),
        }),
      setQuantity: (productId, quantity) =>
        set({
          lines:
            quantity <= 0
              ? get().lines.filter((line) => line.productId !== productId)
              : normalizeCartItems(
                  get().lines.map((line) =>
                    line.productId === productId ? { ...line, quantity } : line,
                  ),
                ),
        }),
      remove: (productId) =>
        set({ lines: get().lines.filter((line) => line.productId !== productId) }),
      removeMany: (productIds) => {
        const remove = new Set(productIds);
        set({ lines: get().lines.filter((line) => !remove.has(line.productId)) });
      },
      clear: () => set({ lines: [] }),
    }),
    {
      name: cartSettings.storageKey,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ lines: state.lines }),
      merge: (persisted, current) => {
        const stored = persisted as { lines?: unknown };
        return { ...current, lines: parseStoredCart({ lines: stored.lines }) };
      },
    },
  ),
);

export function useCartCount(): number {
  const hydrated = useCartStore((state) => state.hydrated);
  const lines = useCartStore((state) => state.lines);
  return hydrated ? lines.reduce((sum, line) => sum + line.quantity, 0) : 0;
}
