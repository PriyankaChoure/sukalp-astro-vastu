import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { apiError, apiOk } from "@/lib/api";
import { generateRef } from "@/lib/ids";
import { PaymentError, startPayment } from "@/services/payments";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response(null, { status: 404 });
  const url = new URL(request.url);
  const target = url.searchParams.get("target");

  try {
    if (target === "booking") {
      const sample = await db.booking.findUnique({ where: { ref: "BK-SAMPLE01" } });
      if (!sample) return new Response("Run `npm run db:seed` first.", { status: 404 });
      const {
        id: _id,
        createdAt: _createdAt,
        updatedAt: _updatedAt,
        ref: _ref,
        status: _status,
        paidAt: _paidAt,
        ...bookingData
      } = sample;
      const booking = await db.booking.create({
        data: {
          ...bookingData,
          details: bookingData.details as Prisma.InputJsonValue,
          ref: generateRef("booking"),
          status: "PENDING_PAYMENT",
        },
      });
      return apiOk({
        ref: booking.ref,
        checkout: await startPayment({ type: "booking", id: booking.id }),
      });
    }

    if (target === "order") {
      const sample = await db.order.findUnique({
        where: { ref: "OD-SAMPLE01" },
        include: { items: true },
      });
      if (!sample) return new Response("Run `npm run db:seed` first.", { status: 404 });
      const {
        id: _id,
        createdAt: _createdAt,
        updatedAt: _updatedAt,
        ref: _ref,
        status: _status,
        paidAt: _paidAt,
        items,
        ...orderData
      } = sample;
      const order = await db.order.create({
        data: {
          ...orderData,
          ref: generateRef("order"),
          status: "PENDING_PAYMENT",
          items: {
            create: items.map(({ id: _itemId, orderId: _orderId, ...item }) => item),
          },
        },
      });
      return apiOk({
        ref: order.ref,
        checkout: await startPayment({ type: "order", id: order.id }),
      });
    }
    return apiError(400, "INVALID_TARGET", "Choose target=booking or target=order");
  } catch (error) {
    if (error instanceof PaymentError) return apiError(409, error.code, error.message);
    console.error("Could not create demo payment", error);
    return apiError(500, "PAYMENT_DEMO_FAILED", "Could not create a demo payment");
  }
}
