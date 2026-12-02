import { env } from "@/lib/env";
import { verifyMetaSignature } from "@/lib/whatsapp/signature";
import { extractStatusUpdates } from "@/lib/whatsapp/status";
import { applyWhatsAppStatusUpdate } from "@/services/notifications";

export const dynamic = "force-dynamic";

export function GET(request: Request): Response {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token === env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge ?? "", { status: 200 });
  }
  return new Response(null, { status: 403 });
}

export async function POST(request: Request): Promise<Response> {
  const appSecret = env.WHATSAPP_APP_SECRET;
  if (!appSecret) return new Response(null, { status: 500 });
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyMetaSignature(rawBody, signature, appSecret)) {
    return new Response(null, { status: 401 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response("OK", { status: 200 });
  }
  try {
    for (const update of extractStatusUpdates(payload)) {
      await applyWhatsAppStatusUpdate(update);
    }
    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("WhatsApp webhook processing failed", error);
    return new Response(null, { status: 500 });
  }
}
