import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { ensureInvoicePdf } from "@/services/invoices";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const type = url.searchParams.get("type");
  const id = url.searchParams.get("id");
  if ((type !== "booking" && type !== "order") || !id)
    return NextResponse.json({ error: "Invalid invoice request" }, { status: 400 });
  const result = await ensureInvoicePdf({ type: type as "booking" | "order", id });
  if (!result) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(result.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline",
      "Cache-Control": "no-store",
    },
  });
}
