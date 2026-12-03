import Link from "next/link";
import { routes } from "@/config";
import type { ProductCategory } from "@/types/catalog";

export function CategoryFilter({
  categories,
  activeSlug,
}: {
  categories: readonly ProductCategory[];
  activeSlug: string | null;
}) {
  if (categories.length < 2) {
    return null;
  }

  const linkClass = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold ${
      active
        ? "bg-primary text-primary-foreground"
        : "bg-muted text-foreground hover:bg-primary-soft"
    }`;

  return (
    <nav aria-label="Product categories" className="mb-8 flex flex-wrap gap-2">
      <Link
        href={routes.shop}
        aria-current={activeSlug === null ? "page" : undefined}
        className={linkClass(activeSlug === null)}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={routes.shopCategory(category.slug)}
          aria-current={activeSlug === category.slug ? "page" : undefined}
          className={linkClass(activeSlug === category.slug)}
        >
          {category.label}
        </Link>
      ))}
    </nav>
  );
}
