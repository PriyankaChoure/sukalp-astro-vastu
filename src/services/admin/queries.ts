import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { adminSettings } from "@/config/admin";
import { buildPageInfo, parsePage } from "@/lib/admin/pagination";
import {
  buildSearchWhere,
  bookingStatusFilter,
  orderStatusFilter,
  parseTab,
  BOOKING_TABS,
  ORDER_TABS,
} from "@/lib/admin/filters";

export async function getDashboardStats() {
  const now = new Date();
  const sevenDays = new Date(now.getTime() + 7 * 86400000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const thirtyDays = new Date(now.getTime() - 30 * 86400000);
  const capturedStatuses = ["CAPTURED", "PARTIALLY_REFUNDED", "REFUNDED"] as const;
  const [
    awaitingScheduling,
    upcoming,
    ordersToShip,
    pendingPayments24h,
    last30,
    thisMonth,
    overdueSessions,
    completedNeedsFiles,
    refundedProblems,
    failedNotifications,
    webhookProblems,
  ] = await Promise.all([
    db.booking.count({ where: { status: "PAID" } }),
    db.booking.findMany({
      where: { status: "SCHEDULED", scheduledAt: { gte: now, lte: sevenDays } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
      include: { customer: true },
    }),
    db.order.count({ where: { status: "PAID" } }),
    db.payment.count({
      where: { status: "CREATED", createdAt: { gte: new Date(now.getTime() - 86400000) } },
    }),
    db.payment.aggregate({
      where: { status: { in: [...capturedStatuses] }, capturedAt: { gte: thirtyDays } },
      _sum: { amountPaise: true, refundedAmountPaise: true },
    }),
    db.payment.aggregate({
      where: { status: { in: [...capturedStatuses] }, capturedAt: { gte: monthStart } },
      _sum: { amountPaise: true, refundedAmountPaise: true },
    }),
    db.booking.findMany({
      where: { status: "SCHEDULED", scheduledAt: { lt: now } },
      take: 20,
      orderBy: { scheduledAt: "asc" },
    }),
    db.booking.findMany({
      where: {
        status: "COMPLETED",
        OR: [{ includesRecording: true }, { includesReport: true }],
        files: { none: {} },
      },
      take: 20,
    }),
    db.booking.findMany({
      where: {
        status: { in: ["CANCELLED", "EXPIRED"] },
        payments: { some: { refundedAmountPaise: { equals: 0 } } },
      },
      take: 20,
    }),
    db.notificationLog.count({
      where: { status: "FAILED", createdAt: { gte: new Date(now.getTime() - 7 * 86400000) } },
    }),
    db.webhookEvent.findMany({
      where: {
        OR: [
          { error: { not: null } },
          { processedAt: null, receivedAt: { lt: new Date(now.getTime() - 10 * 60000) } },
        ],
        receivedAt: { gte: new Date(now.getTime() - 30 * 86400000) },
      },
      take: 20,
      orderBy: { receivedAt: "desc" },
    }),
  ]);
  const sum = (value: {
    _sum: { amountPaise: number | null; refundedAmountPaise: number | null };
  }) => ({
    last30DaysPaise: (value._sum.amountPaise ?? 0) - (value._sum.refundedAmountPaise ?? 0),
  });
  return {
    awaitingScheduling,
    upcoming,
    upcomingCount: upcoming.length,
    ordersToShip,
    pendingPayments24h,
    revenue: {
      ...sum(last30),
      thisMonthPaise: (thisMonth._sum.amountPaise ?? 0) - (thisMonth._sum.refundedAmountPaise ?? 0),
    },
    attention: {
      overdueSessions,
      completedWithoutFiles: completedNeedsFiles,
      refundProblems: refundedProblems,
      failedNotifications,
      webhookProblems,
    },
  };
}

export async function listBookings(input: { tab?: string; q?: string; page?: string }) {
  const tab = parseTab(input.tab, BOOKING_TABS, "all");
  const statuses = bookingStatusFilter(tab);
  const search = buildSearchWhere("bookings", input.q) as Prisma.BookingWhereInput;
  const where = { ...search, ...(statuses ? { status: { in: statuses } } : {}) };
  const [total, bookings] = await Promise.all([
    db.booking.count({ where }),
    db.booking.findMany({
      where,
      include: { customer: true },
      orderBy: { createdAt: "desc" },
      skip: buildPageInfo({
        page: parsePage(input.page),
        pageSize: adminSettings.pageSize,
        total: 0,
      }).skip,
      take: adminSettings.pageSize,
    }),
  ]);
  return {
    bookings,
    tab,
    q: (input.q ?? "").trim().slice(0, 80),
    pageInfo: buildPageInfo({
      page: parsePage(input.page),
      pageSize: adminSettings.pageSize,
      total,
    }),
  };
}

export async function getBookingDetail(ref: string) {
  return db.booking.findUnique({
    where: { ref },
    include: {
      customer: true,
      payments: true,
      files: true,
      downloadLinks: { orderBy: { createdAt: "desc" } },
      invoice: true,
      notifications: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function listOrders(input: { tab?: string; q?: string; page?: string }) {
  const tab = parseTab(input.tab, ORDER_TABS, "all");
  const statuses = orderStatusFilter(tab);
  const search = buildSearchWhere("orders", input.q) as Prisma.OrderWhereInput;
  const where = { ...search, ...(statuses ? { status: { in: statuses } } : {}) };
  const pageInfo = buildPageInfo({
    page: parsePage(input.page),
    pageSize: adminSettings.pageSize,
    total: 0,
  });
  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({
      where,
      include: { customer: true, items: true },
      orderBy: { createdAt: "desc" },
      take: adminSettings.pageSize,
      skip: pageInfo.skip,
    }),
  ]);
  return {
    orders,
    tab,
    q: (input.q ?? "").trim().slice(0, 80),
    pageInfo: buildPageInfo({
      page: parsePage(input.page),
      pageSize: adminSettings.pageSize,
      total,
    }),
  };
}

export async function getOrderDetail(ref: string) {
  return db.order.findUnique({
    where: { ref },
    include: {
      customer: true,
      items: true,
      payments: true,
      invoice: true,
      notifications: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function listCustomers(input: { q?: string; page?: string }) {
  const where = buildSearchWhere("customers", input.q) as Prisma.CustomerWhereInput;
  const [total, customers] = await Promise.all([
    db.customer.count({ where }),
    db.customer.findMany({ where, orderBy: { createdAt: "desc" }, take: adminSettings.pageSize }),
  ]);
  return {
    customers,
    q: (input.q ?? "").trim().slice(0, 80),
    pageInfo: buildPageInfo({
      page: parsePage(input.page),
      pageSize: adminSettings.pageSize,
      total,
    }),
  };
}

export async function getCustomerDetail(id: string) {
  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      bookings: { orderBy: { createdAt: "desc" } },
      orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
    },
  });
  if (!customer) return null;
  const payments = await db.payment
    .findMany({
      where: {
        OR: [{ booking: { customerId: id } }, { order: { customerId: id } }],
        status: { in: ["CAPTURED", "PARTIALLY_REFUNDED", "REFUNDED"] as never },
      },
    })
    .catch(() => []);
  const netAmountSpent = payments.reduce(
    (sum, payment) => sum + payment.amountPaise - payment.refundedAmountPaise,
    0,
  );
  return { ...customer, netAmountSpent };
}

export async function listPayments(input: { tab?: string; q?: string; page?: string }) {
  const tab = input.tab === "attention" ? "attention" : "all";
  const where =
    tab === "attention"
      ? {
          OR: [
            { status: "FAILED" as const },
            { status: "AUTHORIZED" as const },
            { status: "CREATED" as const },
            { failureReason: { not: null } },
          ],
        }
      : {};
  const [total, payments] = await Promise.all([
    db.payment.count({ where }),
    db.payment.findMany({
      where,
      include: { booking: true, order: true },
      orderBy: { createdAt: "desc" },
      take: adminSettings.pageSize,
    }),
  ]);
  return {
    payments,
    tab,
    q: (input.q ?? "").slice(0, 80),
    pageInfo: buildPageInfo({
      page: parsePage(input.page),
      pageSize: adminSettings.pageSize,
      total,
    }),
  };
}

export async function listWebhookProblems() {
  const cutoff = new Date(Date.now() - 30 * 86400000);
  return db.webhookEvent.findMany({
    where: { receivedAt: { gte: cutoff }, OR: [{ error: { not: null } }, { processedAt: null }] },
    orderBy: { receivedAt: "desc" },
  });
}
