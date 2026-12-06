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
    !isValidRef("order", params.ref) ||
    !url.searchParams.get("t") ||
    !verifyAccessToken(url.searchParams.get("t") ?? "", { type: "order", ref: params.ref })
  ) {
    return new NextResponse(null, { status: 404 });
  }
  const order = await db.order.findUnique({ where: { ref: params.ref } });
  if (!order || !["PAID", "SHIPPED", "DELIVERED"].includes(order.status)) {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const { invoice, pdf } = await ensureInvoicePdf({ type: "order", id: order.id });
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
