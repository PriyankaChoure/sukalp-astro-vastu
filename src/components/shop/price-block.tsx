import { business, shopContent } from "@/config";
import { Badge } from "@/components/ui/badge";
import { formatInr } from "@/lib/money";
import { getDiscountPercent } from "@/lib/product";

export function PriceBlock({
  pricePaise,
  mrpPaise,
  size,
  showTaxNote,
}: {
  pricePaise: number;
  mrpPaise: number | null;
  size: "sm" | "lg";
  showTaxNote: boolean;
}) {
  const discountPercent = getDiscountPercent(pricePaise, mrpPaise);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={size === "lg" ? "text-3xl font-bold" : "text-lg font-bold"}>
          {formatInr(pricePaise)}
        </span>
        {mrpPaise !== null ? (
          <>
            <span className="sr-only">Original price</span>
            <span className="text-sm text-muted-foreground line-through">
              {formatInr(mrpPaise)}
            </span>
          </>
        ) : null}
        {discountPercent !== null ? <Badge tone="success">Save {discountPercent}%</Badge> : null}
      </div>
      {showTaxNote ? (
        <p className="mt-1 text-sm text-muted-foreground">
          {business.gst.pricesIncludeGst
            ? shopContent.priceNote.inclusive
            : shopContent.priceNote.exclusive}
        </p>
      ) : null}
    </div>
  );
}
