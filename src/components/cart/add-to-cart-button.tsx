"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { cartSettings } from "@/config/shop";
import { useCartStore } from "@/lib/cart/store";

export function AddToCartButton({ productId }: { productId: string }) {
  const add = useCartStore((state) => state.add);
  const hydrated = useCartStore((state) => state.hydrated);
  const quantity = useCartStore(
    (state) => state.lines.find((line) => line.productId === productId)?.quantity ?? 0,
  );
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 2500);
    return () => window.clearTimeout(timer);
  }, [added]);
  const atLimit = quantity >= cartSettings.maxQuantityPerLine;

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        fullWidth
        disabled={atLimit}
        onClick={() => {
          add(productId, 1);
          setAdded(true);
        }}
      >
        {atLimit ? "Maximum quantity in cart" : "Add to cart"}
      </Button>
      <div role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {added ? (
          "Added to your cart."
        ) : hydrated && quantity > 0 ? (
          <span>
            {quantity} in your cart.{" "}
            <Link className="font-semibold text-primary" href={routes.cart}>
              View cart
            </Link>
          </span>
        ) : null}
      </div>
    </div>
  );
}
