import { shopContent } from "@/config";

export function getDiscountPercent(pricePaise: number, mrpPaise: number | null): number | null {
  if (mrpPaise === null || mrpPaise <= pricePaise) {
    return null;
  }

  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

export function titleCaseFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

export function categoryLabel(slug: string): string {
  return shopContent.categoryLabels[slug] ?? titleCaseFromSlug(slug);
}
