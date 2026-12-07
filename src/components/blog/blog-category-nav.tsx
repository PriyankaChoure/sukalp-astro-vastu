import Link from "next/link";
import { routes } from "@/config/routes";
import type { BlogCategory } from "@/types/blog";

export function BlogCategoryNav({
  categories,
  activeSlug,
}: {
  categories: readonly BlogCategory[];
  activeSlug: string | null;
}) {
  const linkClass = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold ${
      active
        ? "bg-primary text-primary-foreground"
        : "bg-muted text-foreground hover:bg-primary-soft"
    }`;

  return (
    <nav aria-label="Blog categories" className="mb-8 flex flex-wrap gap-2">
      <Link
        href={routes.blog}
        aria-current={activeSlug === null ? "page" : undefined}
        className={linkClass(activeSlug === null)}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={routes.blogCategory(category.slug)}
          aria-current={activeSlug === category.slug ? "page" : undefined}
          className={linkClass(activeSlug === category.slug)}
        >
          {category.title}
        </Link>
      ))}
    </nav>
  );
}
