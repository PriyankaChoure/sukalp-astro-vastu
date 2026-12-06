"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { saveCustomerNotes, anonymiseCustomer } from "@/services/admin/customers";
type State = { ok: boolean; message: string };
export async function customerNotesAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const id = String(formData.get("customerId") ?? "");
  const result = await saveCustomerNotes(id, String(formData.get("notes") ?? "").slice(0, 5000));
  revalidatePath(`/admin/customers/${id}`);
  return result.ok
    ? { ok: true, message: "Notes saved" }
    : { ok: false, message: "Unable to save notes" };
}
export async function anonymiseCustomerAction(_prev: State, formData: FormData): Promise<State> {
  await requireAdmin();
  const id = String(formData.get("customerId") ?? "");
  const phrase = String(formData.get("confirmPhrase") ?? "");
  const result = await anonymiseCustomer(id, phrase);
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}`);
  return result.ok
    ? { ok: true, message: "Customer anonymised" }
    : { ok: false, message: result.reason ?? "Unable to anonymise customer" };
}
