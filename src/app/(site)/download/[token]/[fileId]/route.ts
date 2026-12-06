import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { rateLimitedResponse } from "@/lib/api";
import { lookupDownloadLink, consumeDownload } from "@/services/deliverables";
import { getStorage } from "@/lib/storage";
import { contentDispositionAttachment } from "@/lib/download-rules";

export async function GET(
  request: Request,
  { params }: { params: { token: string; fileId: string } },
) {
  const limit = await checkRateLimit("downloadFile", getClientIp(request.headers));
  if (!limit.ok) return rateLimitedResponse(limit.retryAfterSeconds);

  const result = await lookupDownloadLink(params.token);
  if (result.status !== "ok") {
    const suffix = result.status === "limit_reached" ? "?e=limit" : "";
    return NextResponse.redirect(new URL(`/download/${params.token}${suffix}`, request.url), 302);
  }
  const file = result.files.find((candidate) => candidate.id === params.fileId);
  if (!file) return new NextResponse(null, { status: 404 });
  if (!(await consumeDownload(result.link.id))) {
    return NextResponse.redirect(new URL(`/download/${params.token}?e=limit`, request.url), 302);
  }
  const storage = getStorage();
  const signedUrl = await storage.createDownloadUrl(file.storageKey, {
    fileName: file.fileName,
    contentType: file.mimeType,
    expiresInSeconds: 60,
  });
  if (signedUrl) {
    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const stored = await storage.read(file.storageKey);
  if (!stored) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(stored.body), {
    status: 200,
    headers: {
      "Content-Type": stored.contentType ?? file.mimeType,
      "Content-Disposition": contentDispositionAttachment(file.fileName),
      "Cache-Control": "no-store",
    },
  });
}
