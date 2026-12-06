import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { getStorage } from "@/lib/storage";
import { adminSettings } from "@/config/admin";
import { addDeliverableFile } from "@/services/deliverables";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (getStorage().kind !== "local")
    return NextResponse.json({ error: "Direct upload required" }, { status: 409 });
  const form = await request.formData();
  const bookingId = String(form.get("bookingId") ?? "");
  const kind = String(form.get("kind") ?? "");
  const file = form.get("file");
  if (
    !bookingId ||
    !file ||
    typeof file === "string" ||
    !["RECORDING", "REPORT_PDF", "OTHER"].includes(kind)
  )
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  if (file.size > adminSettings.maxServerUploadBytes)
    return NextResponse.json({ error: "File exceeds 25 MB" }, { status: 413 });
  const fileRecord = await addDeliverableFile({
    bookingId,
    kind: kind as "RECORDING" | "REPORT_PDF" | "OTHER",
    fileName: file.name,
    mimeType: file.type,
    body: Buffer.from(await file.arrayBuffer()),
  });
  return NextResponse.json(
    { ok: true, fileId: fileRecord.id },
    { headers: { "Cache-Control": "no-store" } },
  );
}
