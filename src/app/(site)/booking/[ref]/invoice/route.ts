import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isValidRef } from "@/lib/ids";
import { verifyAccessToken } from "@/lib/tokens";
import { contentDispositionAttachment } from "@/lib/download-rules";
import { ensureInvoicePdf } from "@/services/invoices";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { ref: string } }) {
  const url = new URL(request.url);
  if (
    !isValidRef("booking", params.ref) ||
    !url.searchParams.get("t") ||
    !verifyAccessToken(url.searchParams.get("t") ?? "", { type: "booking", ref: params.ref })
  ) {
    return new NextResponse(null, { status: 404 });
  }
  const booking = await db.booking.findUnique({ where: { ref: params.ref } });
  if (!booking || !["PAID", "SCHEDULED", "COMPLETED"].includes(booking.status)) {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const { invoice, pdf } = await ensureInvoicePdf({ type: "booking", id: booking.id });
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": contentDispositionAttachment(
          `Invoice-${invoice.number.replace(/\//g, "-")}.pdf`,
        ),
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    console.error("Invoice download failed", error);
    return new NextResponse(null, { status: 404 });
  }
}
