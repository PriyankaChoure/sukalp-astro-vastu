import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isValidRef } from "@/lib/ids";
import { verifyAccessToken } from "@/lib/tokens";
import { formatInr } from "@/lib/money";
import { Section, SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { PendingRefresh } from "@/components/checkout/pending-refresh";
import { StatusTimeline } from "@/components/status/status-timeline";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { ref: string } }): Promise<Metadata> {
  return {
    title: `Order ${params.ref}`,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: { ref: string };
  searchParams: { t?: string };
}) {
  if (
    !isValidRef("order", params.ref) ||
    !searchParams.t ||
    !verifyAccessToken(searchParams.t, { type: "order", ref: params.ref })
  )
    notFound();
  const order = await db.order.findUnique({
    where: { ref: params.ref },
    include: { items: true },
  });
  if (!order) notFound();

  const messages = {
    PENDING_PAYMENT: "Your payment is pending.",
    PAID: "Payment received. We are preparing your order.",
    SHIPPED: "Your order has been shipped.",
    DELIVERED: "Your order has been delivered.",
    CANCELLED: "This order was cancelled.",
    EXPIRED: "This order has expired.",
  };
  const safeTrackingUrl =
    order.trackingUrl && /^https?:\/\//i.test(order.trackingUrl) ? order.trackingUrl : null;

  return (
    <Section>
      <SectionHeading title={`Order ${order.ref}`} />
      {order.status === "PENDING_PAYMENT" ? <PendingRefresh /> : null}
      <Badge
        tone={
          order.status === "PAID" || order.status === "DELIVERED"
            ? "success"
            : order.status === "CANCELLED" || order.status === "EXPIRED"
              ? "danger"
              : "primary"
        }
      >
        {order.status}
      </Badge>
      <p className="mt-3 text-lg">{messages[order.status]}</p>
      {!["CANCELLED", "EXPIRED"].includes(order.status) ? (
        <StatusTimeline
          steps={["Placed", "Paid", "Shipped", "Delivered"]}
          current={
            order.status === "PENDING_PAYMENT"
              ? 0
              : order.status === "PAID"
                ? 1
                : order.status === "SHIPPED"
                  ? 2
                  : 3
          }
        />
      ) : null}
      {["PAID", "SHIPPED", "DELIVERED"].includes(order.status) ? (
        <ButtonLink
          href={`${routes.orderInvoice(order.ref)}?t=${encodeURIComponent(searchParams.t ?? "")}`}
          variant="outline"
          size="sm"
          className="mt-5"
        >
          Download invoice
        </ButtonLink>
      ) : null}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-semibold">Items</h2>
          <ul className="space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>{formatInr(item.lineTotalPaise)}</strong>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2">
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{order.shippingFeePaise === 0 ? "Free" : formatInr(order.shippingFeePaise)}</dd>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <dt>Total</dt>
              <dd>{formatInr(order.totalPaise)}</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2 className="mb-4 font-semibold">Delivery address</h2>
          <address className="not-italic">
            {order.shippingName}
            <br />
            {order.shippingLine1}
            <br />
            {order.shippingLine2 ? (
              <>
                {order.shippingLine2}
                <br />
              </>
            ) : null}
            {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
            <br />
            {order.shippingCountry}
          </address>
          {order.courierName || order.trackingNumber ? (
            <div className="mt-6">
              <h2 className="font-semibold">Courier and tracking</h2>
              {order.courierName ? <p>{order.courierName}</p> : null}
              {safeTrackingUrl ? (
                <a
                  className="underline"
                  href={safeTrackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {order.trackingNumber ?? "Track shipment"}
                </a>
              ) : order.trackingNumber ? (
                <p>{order.trackingNumber}</p>
              ) : null}
            </div>
          ) : null}
          <p className="mt-6">
            Contact: {order.contactEmail} · {order.contactWhatsapp}
          </p>
        </div>
      </div>
    </Section>
  );
}
