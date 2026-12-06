"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { retryWebhookEvent } from "@/services/admin/webhooks";
type State = { ok: boolean; message: string };
export async function retryWebhookAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const id = String(formData.get("eventId") ?? "");
  const result = await retryWebhookEvent(id);
  revalidatePath("/admin/webhooks");
  return result.ok
    ? { ok: true, message: "Webhook retried" }
    : { ok: false, message: result.message ?? "Retry failed" };
}
