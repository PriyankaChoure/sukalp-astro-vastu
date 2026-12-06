import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { getStorage } from "@/lib/storage";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const file = await db.deliverableFile.findUnique({ where: { id: params.id } });
  if (!file) return NextResponse.json({ error: "File not found" }, { status: 404 });
  const storage = getStorage();
  const direct = await storage.createDownloadUrl(file.storageKey, {
    fileName: file.fileName,
    contentType: file.mimeType,
    expiresInSeconds: 60,
  });
  if (direct)
    return NextResponse.redirect(direct, {
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
      },
    });
  const stored = await storage.read(file.storageKey);
  if (!stored) return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  return new NextResponse(new Uint8Array(stored.body), {
    headers: {
      "Content-Type": stored.contentType ?? file.mimeType,
      "Content-Disposition": `attachment; filename="${file.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
