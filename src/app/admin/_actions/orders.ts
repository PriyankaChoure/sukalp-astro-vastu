"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { isHttpUrl, isValidCourierName, isValidTrackingNumber } from "@/lib/admin/rules";
import { shipOrder, markOrderDelivered, cancelOrder } from "@/services/admin/orders";
type State = { ok: boolean; message: string };
export async function shipOrderAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const parsed = z
    .object({
      orderId: z.string().min(1),
      courierName: z.string().min(1).max(60),
      trackingNumber: z.string().min(1).max(60),
      trackingUrl: z.string().max(300).optional(),
      notify: z.enum(["on", ""]).optional(),
    })
    .safeParse({
      orderId: formData.get("orderId"),
      courierName: formData.get("courierName"),
      trackingNumber: formData.get("trackingNumber"),
      trackingUrl: formData.get("trackingUrl") || undefined,
      notify: formData.get("notify") ? "on" : "",
    });
  if (!parsed.success) return { ok: false, message: "Please check the shipping fields" };
  if (
    !isValidCourierName(parsed.data.courierName) ||
    !isValidTrackingNumber(parsed.data.trackingNumber)
  )
    return { ok: false, message: "Invalid courier or tracking details" };
  if (parsed.data.trackingUrl && !isHttpUrl(parsed.data.trackingUrl, { httpsOnly: true }))
    return { ok: false, message: "Tracking URL must be HTTPS" };
  const result = await shipOrder({ ...parsed.data, notify: parsed.data.notify === "on" });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  return result.ok
    ? { ok: true, message: "Order marked shipped" }
    : { ok: false, message: "Order could not be shipped" };
}
export async function deliveredAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const result = await markOrderDelivered(orderId);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return result.ok
    ? { ok: true, message: "Order marked delivered" }
    : { ok: false, message: "Status transition not allowed" };
}
export async function cancelOrderAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const result = await cancelOrder(orderId);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return result.ok
    ? { ok: true, message: "Order cancelled" }
    : { ok: false, message: "Status transition not allowed" };
}
