import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Truck } from "lucide-react";
import { routes, shipping } from "@/config";
import { ProductActions } from "@/components/shop/product-actions";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { PriceBlock } from "@/components/shop/price-block";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeading } from "@/components/ui/section";
import { categoryLabel } from "@/lib/product";
import { formatInr, rupeesToPaise } from "@/lib/money";
import { productRepository } from "@/repositories/products";

type ProductPageProps = {
  params: { slug: string };
};

export async function generateStaticParams() {
  const products = await productRepository.list();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await productRepository.getBySlug(params.slug);
  if (!product) {
    return {};
  }
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await productRepository.getBySlug(params.slug);
  if (!product) {
    notFound();
  }
  const [related] = await Promise.all([productRepository.listRelated(product, 4)]);

  return (
    <>
      <Section>
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={routes.home} className="hover:text-foreground">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={routes.shop} className="hover:text-foreground">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={routes.shopCategory(product.category)}
                aria-current="page"
                className="hover:text-foreground"
              >
                {categoryLabel(product.category)}
              </Link>
            </li>
          </ol>
        </nav>
        <div className="grid gap-10 lg:grid-cols-2">
          <ProductGallery images={product.images} name={product.name} />
          <div className="space-y-6">
            <div className="space-y-3">
              <Badge tone="neutral">{categoryLabel(product.category)}</Badge>
              <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>
              <PriceBlock
                pricePaise={product.pricePaise}
                mrpPaise={product.mrpPaise}
                size="lg"
                showTaxNote
              />
            </div>
            <p className="text-muted-foreground">{product.shortDescription}</p>
            {product.highlights.length > 0 ? (
              <ul className="space-y-2">
                {product.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <ProductActions product={product} />
            {product.type === "PHYSICAL" ? (
              <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                <p className="flex items-start gap-2">
                  <Truck size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
                  <span>
                    Delivered across India in {shipping.estimatedDeliveryDays.min} to{" "}
                    {shipping.estimatedDeliveryDays.max} days after dispatch.
                    {shipping.freeShippingAboveInr > 0
                      ? ` Free shipping on orders of ${formatInr(
                          rupeesToPaise(shipping.freeShippingAboveInr),
                        )} or more.`
                      : ""}
                  </span>
                </p>
                <Link
                  href={routes.shippingPolicy}
                  className="mt-2 inline-block font-semibold text-primary hover:underline"
                >
                  View shipping policy
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </Section>
      <Section tone="muted">
        <SectionHeading title="About this product" />
        <div className="max-w-3xl space-y-4 text-muted-foreground">
          {product.description.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={`${index}-${paragraph}`}>{paragraph}</p>
          ))}
        </div>
      </Section>
      {related.length > 0 ? (
        <Section>
          <SectionHeading title="You may also like" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
