import type { BookingStatus, OrderStatus, Prisma } from "@prisma/client";

export const BOOKING_TABS = [
  "needs-scheduling",
  "scheduled",
  "completed",
  "unpaid",
  "cancelled",
  "all",
] as const;
export const ORDER_TABS = [
  "to-ship",
  "shipped",
  "delivered",
  "unpaid",
  "cancelled",
  "all",
] as const;

export function parseTab<T extends string>(
  value: string | undefined,
  tabs: readonly T[],
  defaultTab: T,
): T {
  return tabs.includes(value as T) ? (value as T) : defaultTab;
}

export function bookingStatusFilter(
  tab: (typeof BOOKING_TABS)[number],
): BookingStatus[] | undefined {
  if (tab === "needs-scheduling") return ["PAID"];
  if (tab === "scheduled") return ["SCHEDULED"];
  if (tab === "completed") return ["COMPLETED"];
  if (tab === "unpaid") return ["PENDING_PAYMENT", "EXPIRED"];
  if (tab === "cancelled") return ["CANCELLED"];
  return undefined;
}

export function orderStatusFilter(tab: (typeof ORDER_TABS)[number]): OrderStatus[] | undefined {
  if (tab === "to-ship") return ["PAID"];
  if (tab === "shipped") return ["SHIPPED"];
  if (tab === "delivered") return ["DELIVERED"];
  if (tab === "unpaid") return ["PENDING_PAYMENT", "EXPIRED"];
  if (tab === "cancelled") return ["CANCELLED"];
  return undefined;
}

export function buildSearchWhere(
  kind: "bookings" | "orders" | "customers",
  q: string | undefined,
): Prisma.BookingWhereInput | Prisma.OrderWhereInput | Prisma.CustomerWhereInput {
  const query = (q ?? "").trim().slice(0, 80);
  if (!query) return {};
  const digits = query.replace(/\D/g, "");
  if (kind === "customers") {
    return {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
        { whatsappNumber: { contains: digits || query, mode: "insensitive" } },
      ],
    };
  }
  return {
    OR: [
      { ref: { contains: query, mode: "insensitive" } },
      { contactName: { contains: query, mode: "insensitive" } },
      { contactEmail: { contains: query, mode: "insensitive" } },
      { contactWhatsapp: { contains: digits || query, mode: "insensitive" } },
    ],
  };
}
