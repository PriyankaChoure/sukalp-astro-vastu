"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { resendNotification } from "@/services/admin/notifications";
type State = { ok: boolean; message: string };
export async function resendNotificationAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const logId = String(formData.get("logId") ?? "");
  const result = await resendNotification(logId);
  revalidatePath("/admin");
  return result.ok
    ? { ok: true, message: "Notification resent" }
    : { ok: false, message: "Unable to resend notification" };
}
