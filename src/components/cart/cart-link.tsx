"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { routes } from "@/config/routes";
import { useCartCount } from "@/lib/cart/store";

export function CartLink() {
  const count = useCartCount();
  return (
    <Link
      href={routes.cart}
      aria-label={`Cart, ${count} items`}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-primary hover:bg-primary-soft"
    >
      <ShoppingCart aria-hidden="true" size={20} />
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-accent px-1 text-center text-xs font-bold text-accent-foreground">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
