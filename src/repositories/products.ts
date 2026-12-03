import { products } from "@/config/products";
import { categoryLabel } from "@/lib/product";
import { rupeesToPaise } from "@/lib/money";
import type { Product, ProductCategory, ProductListOptions } from "@/types/catalog";
import type { ProductConfig } from "@/lib/validation/catalog";

export function toProduct(item: ProductConfig): Product {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    shortDescription: item.shortDescription,
    description: item.description,
    highlights: item.highlights,
    category: item.category,
    type: item.type,
    pricePaise: rupeesToPaise(item.priceInr),
    mrpPaise: item.mrpInr === undefined ? null : rupeesToPaise(item.mrpInr),
    gstRatePercent: item.gstRatePercent,
    hsnCode: item.hsnCode,
    weightGrams: item.weightGrams ?? null,
    images: item.images,
    image: item.images[0] ?? "/images/placeholder.svg",
    inStock: item.inStock,
    featured: item.featured,
    sortOrder: item.sortOrder,
  };
}

export interface ProductRepository {
  list(options?: ProductListOptions): Promise<Product[]>;
  getBySlug(slug: string): Promise<Product | null>;
  getByIds(ids: readonly string[]): Promise<Product[]>;
  listCategories(): Promise<ProductCategory[]>;
  listRelated(product: Product, limit?: number): Promise<Product[]>;
}

export function createConfigProductRepository(items: readonly ProductConfig[]): ProductRepository {
  const activeProducts = items
    .filter((item) => item.active)
    .map(toProduct)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  return {
    async list(options = {}) {
      let result = activeProducts;
      if (options.category !== undefined) {
        result = result.filter((product) => product.category === options.category);
      }
      if (options.featuredOnly) {
        result = result.filter((product) => product.featured);
      }
      if (options.limit !== undefined) {
        result = result.slice(0, Math.max(0, options.limit));
      }
      return [...result];
    },

    async getBySlug(slug) {
      return activeProducts.find((product) => product.slug === slug) ?? null;
    },

    async getByIds(ids) {
      const byId = new Map(activeProducts.map((product) => [product.id, product]));
      return ids.flatMap((id) => {
        const product = byId.get(id);
        return product ? [product] : [];
      });
    },

    async listCategories() {
      const counts = new Map<string, number>();
      for (const product of activeProducts) {
        counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
      }
      return [...counts.entries()]
        .map(([slug, count]) => ({ slug, label: categoryLabel(slug), count }))
        .sort((a, b) => a.label.localeCompare(b.label));
    },

    async listRelated(product, limit = 4) {
      const others = activeProducts.filter((candidate) => candidate.id !== product.id);
      return [
        ...others.filter((candidate) => candidate.category === product.category),
        ...others.filter((candidate) => candidate.category !== product.category),
      ].slice(0, Math.max(0, limit));
    },
  };
}

export const productRepository = createConfigProductRepository(products);
