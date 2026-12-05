import type { ProductRepository } from "@/repositories/products";
import { productRepository } from "@/repositories/products";
import { priceCart } from "./pricing";
import type { CartIssue, CartQuote, QuoteCart } from "@/types/cart";

export async function buildCartQuote(
  items: { productId: string; quantity: number }[],
  shippingStateCode: string | null = null,
  repository: ProductRepository = productRepository,
): Promise<CartQuote> {
  const products = await repository.getByIds(items.map((item) => item.productId));
  const byId = new Map(products.map((product) => [product.id, product]));
  const issues: CartIssue[] = [];
  const sellable: { product: (typeof products)[number]; quantity: number }[] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) {
      issues.push({ productId: item.productId, code: "UNAVAILABLE", name: null });
      continue;
    }
    if (!product.inStock) {
      issues.push({ productId: item.productId, code: "OUT_OF_STOCK", name: product.name });
      continue;
    }
    sellable.push({ product, quantity: item.quantity });
  }

  const priced = priceCart(sellable, shippingStateCode);
  const cart: QuoteCart = {
    ...priced,
    lines: priced.lines.map((line) => ({
      ...line,
      image: byId.get(line.productId)?.image ?? "/images/placeholder.svg",
    })),
  };
  return { cart, issues };
}
