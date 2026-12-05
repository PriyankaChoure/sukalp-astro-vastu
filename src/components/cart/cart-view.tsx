"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartQuote } from "@/lib/cart/use-cart-quote";
import { useCartStore } from "@/lib/cart/store";
import { routes } from "@/config/routes";
import { formatInr } from "@/lib/money";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { QuantityStepper } from "./quantity-stepper";
import { OrderSummary } from "./order-summary";

export function CartView() {
  const lines = useCartStore((state) => state.lines);
  const hydrated = useCartStore((state) => state.hydrated);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const removeMany = useCartStore((state) => state.removeMany);
  const { quote, loading, error, retry } = useCartQuote(lines, hydrated);
  if (!hydrated || loading) return <p className="text-muted-foreground">Loading your cart...</p>;
  if (lines.length === 0) return <p className="text-muted-foreground">Your cart is empty.</p>;
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <Button onClick={retry}>Retry</Button>
      </div>
    );
  if (!quote) return null;

  const unavailable = quote.issues;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        {unavailable.length > 0 ? (
          <div role="alert" className="rounded-md border border-danger p-4">
            <p className="font-semibold">Some items could not be priced</p>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {unavailable.map((issue) => (
                <li key={issue.productId}>
                  {issue.name ?? "Unavailable item"} ({issue.code})
                </li>
              ))}
            </ul>
            <Button
              className="mt-3"
              variant="outline"
              onClick={() => removeMany(unavailable.map((issue) => issue.productId))}
            >
              Remove these items
            </Button>
          </div>
        ) : null}
        {quote.cart.lines.map((line) => (
          <Card key={line.productId}>
            <CardBody className="flex gap-4">
              <Image
                src={line.image}
                alt=""
                width={96}
                height={96}
                className="h-24 w-24 rounded-md object-cover"
              />
              <div className="flex-1">
                <Link href={routes.product(line.slug)} className="font-semibold text-primary">
                  {line.name}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatInr(line.unitPricePaise)} each
                </p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <QuantityStepper
                    name={line.name}
                    quantity={line.quantity}
                    onChange={(quantity) => setQuantity(line.productId, quantity)}
                  />
                  <button
                    type="button"
                    className="text-sm underline"
                    onClick={() => remove(line.productId)}
                  >
                    Remove <span className="sr-only">{line.name}</span>
                  </button>
                </div>
              </div>
              <p className="font-semibold">{formatInr(line.lineTotalPaise)}</p>
            </CardBody>
          </Card>
        ))}
      </div>
      <Card className="h-fit lg:sticky lg:top-24">
        <CardBody>
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          <OrderSummary cart={quote.cart} />
          {unavailable.length > 0 ? (
            <Button fullWidth disabled className="mt-6">
              Proceed to checkout
            </Button>
          ) : (
            <ButtonLink href={routes.checkout} fullWidth className="mt-6">
              Proceed to checkout
            </ButtonLink>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
