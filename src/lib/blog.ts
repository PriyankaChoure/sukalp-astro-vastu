import { blogSettings } from "@/config/blog";

export function readingTimeMinutes(words: number, wordsPerMinute = blogSettings.wordsPerMinute) {
  if (!Number.isFinite(words) || words <= 0) return 1;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export function countWords(text: string) {
  const words = text.trim().match(/\S+/g);
  return words?.length ?? 0;
}

export function safeHref(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? value : null;
  } catch {
    return null;
  }
}

export function formatBlogDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function isReservedBlogSlug(slug: string) {
  return blogSettings.reservedSlugs.some(
    (reserved) => reserved.toLowerCase() === slug.toLowerCase(),
  );
}

export function buildPageInfo({
  page,
  pageSize,
  total,
}: {
  page: number;
  pageSize: number;
  total: number;
}) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(Math.max(0, total) / safePageSize));
  const safePage = Math.max(1, Math.min(Math.floor(page) || 1, totalPages));
  return {
    page: safePage,
    totalPages,
    from: (safePage - 1) * safePageSize,
    to: safePage * safePageSize,
  };
}
