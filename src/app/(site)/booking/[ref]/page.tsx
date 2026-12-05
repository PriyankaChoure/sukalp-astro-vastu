import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { consultationContent } from "@/config";
import { db } from "@/lib/db";
import { formatInr } from "@/lib/money";
import { isValidRef } from "@/lib/ids";
import { verifyAccessToken } from "@/lib/tokens";
import { formatDateTimeIst } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Section, SectionHeading } from "@/components/ui/section";
import { PendingRefresh } from "@/components/checkout/pending-refresh";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params: _params,
}: {
  params: { ref: string };
}): Promise<Metadata> {
  return {
    title: "Your booking",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: { ref: string };
  searchParams: { t?: string };
}) {
  if (
    !isValidRef("booking", params.ref) ||
    !searchParams.t ||
    !verifyAccessToken(searchParams.t, { type: "booking", ref: params.ref })
  ) {
    notFound();
  }
  const booking = await db.booking.findUnique({ where: { ref: params.ref } });
  if (!booking) notFound();

  const messages = {
    PENDING_PAYMENT: "We are confirming your payment",
    PAID: "Payment received. We will contact you shortly to fix a convenient time.",
    SCHEDULED: "",
    COMPLETED: "Your consultation has been completed.",
    CANCELLED: "This booking was cancelled.",
    EXPIRED: "This booking has expired.",
  };
  const safeMeetingLink =
    booking.meetingLink && /^https?:\/\//i.test(booking.meetingLink) ? booking.meetingLink : null;

  return (
    <Section>
      <SectionHeading title="Your booking" />
      {booking.status === "PENDING_PAYMENT" ? <PendingRefresh /> : null}
      <Badge
        tone={
          booking.status === "PAID" || booking.status === "COMPLETED"
            ? "success"
            : booking.status === "CANCELLED" || booking.status === "EXPIRED"
              ? "danger"
              : "primary"
        }
      >
        {booking.status}
      </Badge>
      <p className="mt-3 text-lg">
        {booking.status === "SCHEDULED" && booking.scheduledAt
          ? `Scheduled for ${formatDateTimeIst(booking.scheduledAt)}`
          : booking.status === "SCHEDULED"
            ? "Your consultation is scheduled."
            : messages[booking.status]}
      </p>
      {booking.status === "SCHEDULED" ? (
        <div className="mt-3">
          {safeMeetingLink ? (
            <a
              className="font-semibold text-primary underline"
              href={safeMeetingLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join consultation
            </a>
          ) : (
            <p>We will call you using the WhatsApp number on this booking.</p>
          )}
        </div>
      ) : null}

      <dl className="mt-8 grid max-w-xl gap-3">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Booking reference</dt>
          <dd className="font-semibold">{booking.ref}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Consultation</dt>
          <dd className="text-right font-semibold">{booking.consultationName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Duration</dt>
          <dd>{booking.durationMinutes} min</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Mode</dt>
          <dd>{consultationContent.modeLabels[booking.mode]}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-semibold">{formatInr(booking.amountPaise)}</dd>
        </div>
      </dl>
      <p className="mt-6">
        Contact: {booking.contactEmail} · {booking.contactWhatsapp}
      </p>
    </Section>
  );
}
