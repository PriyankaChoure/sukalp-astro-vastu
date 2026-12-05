import { business, shopContent } from "@/config";
import { formatInr } from "@/lib/money";
import type { PricedCart } from "@/types/cart";

export function OrderSummary({ cart }: { cart: PricedCart }) {
  return (
    <div className="space-y-4">
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt>Subtotal</dt>
          <dd className="font-medium">{formatInr(cart.subtotalPaise)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Shipping</dt>
          <dd className="font-medium">
            {cart.shippingFeePaise === 0 ? "Free" : formatInr(cart.shippingFeePaise)}
          </dd>
        </div>
        {cart.amountToFreeShippingPaise !== null ? (
          <div className="rounded-md bg-primary-soft p-3 text-primary">
            Add {formatInr(cart.amountToFreeShippingPaise)} for free shipping
          </div>
        ) : null}
        <div className="flex justify-between gap-4 border-t border-border pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd>{formatInr(cart.totalPaise)}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">
        {business.gst.pricesIncludeGst
          ? shopContent.priceNote.inclusive
          : shopContent.priceNote.exclusive}
      </p>
    </div>
  );
}
