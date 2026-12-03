import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { categoryLabel } from "@/lib/product";
import type { Product } from "@/types/catalog";
import { PriceBlock } from "./price-block";

export function ProductCard({
  product,
  headingLevel = "h3",
}: {
  product: Product;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;

  return (
    <Card className="group overflow-hidden">
      <Link href={routes.product(product.slug)} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {!product.inStock ? (
            <Badge tone="danger" className="absolute left-3 top-3">
              Out of stock
            </Badge>
          ) : null}
        </div>
        <div className="space-y-3 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {categoryLabel(product.category)}
          </p>
          <Heading className="text-lg font-semibold">{product.name}</Heading>
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>
          <PriceBlock
            pricePaise={product.pricePaise}
            mrpPaise={product.mrpPaise}
            size="sm"
            showTaxNote={false}
          />
        </div>
      </Link>
    </Card>
  );
}
