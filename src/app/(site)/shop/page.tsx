import type { Metadata } from "next";
import { shopContent } from "@/config";
import { CategoryFilter } from "@/components/shop/category-filter";
import { ProductCard } from "@/components/shop/product-card";
import { Section, SectionHeading } from "@/components/ui/section";
import { productRepository } from "@/repositories/products";

type ShopPageProps = {
  searchParams: { category?: string | string[] };
};

async function resolveCategory(categoryParam: string | string[] | undefined) {
  const categorySlug = Array.isArray(categoryParam) ? categoryParam[0] : categoryParam;
  const categories = await productRepository.listCategories();
  return {
    categories,
    activeCategory: categories.find((category) => category.slug === categorySlug) ?? null,
  };
}

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const { activeCategory } = await resolveCategory(searchParams.category);
  return {
    title: activeCategory ? `${activeCategory.label} | ${shopContent.title}` : shopContent.title,
    description: shopContent.description,
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { categories, activeCategory } = await resolveCategory(searchParams.category);
  const products = await productRepository.list({ category: activeCategory?.slug });

  return (
    <Section>
      <SectionHeading
        as="h1"
        title={activeCategory?.label ?? shopContent.title}
        description={shopContent.description}
      />
      <CategoryFilter categories={categories} activeSlug={activeCategory?.slug ?? null} />
      {products.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} headingLevel="h2" />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">{shopContent.emptyState}</p>
      )}
    </Section>
  );
}
