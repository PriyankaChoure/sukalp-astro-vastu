import { adminSettings } from "@/config/admin";

export function parsePage(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function buildPageInfo(input: { page: number; pageSize: number; total: number }) {
  const pageSize = Math.max(1, input.pageSize);
  const totalPages = Math.max(1, Math.ceil(input.total / pageSize));
  const page = Math.min(Math.max(1, input.page), totalPages);
  return {
    page,
    totalPages,
    skip: (page - 1) * pageSize,
    take: pageSize,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}

export { adminSettings };
