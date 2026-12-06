import "server-only";
import { db } from "@/lib/db";
import { canTransitionOrder } from "@/lib/admin/rules";
import { notifyOrderShipped } from "@/services/notification-events";
import { recordAudit } from "./audit";

export async function shipOrder(input: {
  orderId: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
  notify: boolean;
}) {
  const order = await db.order.findUnique({ where: { id: input.orderId } });
  if (!order || (order.status !== "PAID" && order.status !== "SHIPPED")) return { ok: false };
  const result = await db.order.updateMany({
    where: { id: input.orderId, status: order.status },
    data: {
      courierName: input.courierName,
      trackingNumber: input.trackingNumber,
      trackingUrl: input.trackingUrl?.trim() || null,
      shippedAt: order.shippedAt ?? new Date(),
      status: "SHIPPED",
    },
  });
  if (result.count !== 1) return { ok: false };
  const updated = await db.order.findUnique({
    where: { id: input.orderId },
    include: { items: true },
  });
  if (!updated) return { ok: false };
  await recordAudit({
    action: "ship_order",
    entityType: "Order",
    entityId: input.orderId,
    details: {
      courierName: input.courierName,
      trackingNumber: input.trackingNumber,
      notify: input.notify,
    },
  });
  return { ok: true, notify: input.notify ? await notifyOrderShipped(updated) : undefined };
}

export async function markOrderDelivered(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, select: { status: true } });
  if (!order || !canTransitionOrder(order.status, "DELIVERED")) return { ok: false };
  const result = await db.order.updateMany({
    where: { id: orderId, status: "SHIPPED" },
    data: { status: "DELIVERED", deliveredAt: new Date() },
  });
  if (result.count === 1)
    await recordAudit({ action: "order_delivered", entityType: "Order", entityId: orderId });
  return { ok: result.count === 1 };
}

export async function cancelOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, select: { status: true } });
  if (!order || !canTransitionOrder(order.status, "CANCELLED")) return { ok: false };
  const result = await db.order.updateMany({
    where: { id: orderId, status: order.status },
    data: { status: "CANCELLED" },
  });
  if (result.count === 1)
    await recordAudit({ action: "order_cancelled", entityType: "Order", entityId: orderId });
  return { ok: result.count === 1 };
}
