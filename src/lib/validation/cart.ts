import { z } from "zod";
import { cartSettings } from "@/config/shop";

export const cartItemSchema = z.object({
  productId: z.string().min(1).max(100),
  quantity: z.number().int().min(1),
});

export const cartItemsSchema = z
  .array(cartItemSchema)
  .min(1, "Your cart is empty")
  .max(cartSettings.maxLines);

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export function normalizeCartItems(items: CartItemInput[]): CartItemInput[] {
  const merged = new Map<string, number>();
  for (const item of items) {
    if (!item.productId) continue;
    const quantity = Math.max(
      1,
      Math.min(cartSettings.maxQuantityPerLine, Math.floor(item.quantity)),
    );
    merged.set(
      item.productId,
      Math.min(cartSettings.maxQuantityPerLine, (merged.get(item.productId) ?? 0) + quantity),
    );
  }
  return [...merged.entries()].slice(0, cartSettings.maxLines).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function parseStoredCart(raw: unknown): CartItemInput[] {
  if (typeof raw !== "object" || raw === null || !("lines" in raw)) return [];
  const result = cartItemsSchema.safeParse((raw as { lines?: unknown }).lines);
  return result.success ? normalizeCartItems(result.data) : [];
}
