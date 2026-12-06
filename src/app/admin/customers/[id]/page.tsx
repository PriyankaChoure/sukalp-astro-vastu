import { requireAdmin } from "@/lib/admin/auth";
import { getCustomerDetail } from "@/services/admin/queries";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { customerNotesAction, anonymiseCustomerAction } from "@/app/admin/_actions/customers";
import { adminSettings } from "@/config/admin";
import { formatInr } from "@/lib/money";
export const dynamic = "force-dynamic";
export default async function CustomerDetail({ params }: { params: { id: string } }) {
  await requireAdmin();
  const c = await getCustomerDetail(params.id);
  if (!c) return notFound();
  return (
    <>
      <PageHeader title={c.name} />
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded border p-5">
          <p>{c.email}</p>
          <p>
            <a className="text-primary" href={`https://wa.me/${c.whatsappNumber}`}>
              {c.whatsappNumber}
            </a>
          </p>
          <p>WhatsApp consent: {c.whatsappOptIn ? "Yes" : "No"}</p>
          <p className="mt-3 font-semibold">Net spent: {formatInr(c.netAmountSpent)}</p>
        </div>
        <form action={customerNotesAction as never} className="rounded border p-5">
          <input type="hidden" name="customerId" value={c.id} />
          <label className="text-sm">
            Admin notes
            <textarea
              name="notes"
              defaultValue={c.notes ?? ""}
              className="mt-1 min-h-24 w-full rounded border px-3 py-2"
            />
          </label>
          <SubmitButton>Save notes</SubmitButton>
        </form>
      </section>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">History</h2>
        <p>
          {c.bookings.length} bookings · {c.orders.length} orders
        </p>
      </section>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Anonymise customer</h2>
        <p className="mb-3 text-sm text-danger">
          This permanently removes personal data and deliverables. Customer must have no
          PAID/SCHEDULED bookings or PAID/SHIPPED orders.
        </p>
        <form action={anonymiseCustomerAction as never} className="flex max-w-md gap-2">
          <input type="hidden" name="customerId" value={c.id} />
          <input
            name="confirmPhrase"
            placeholder={adminSettings.anonymiseConfirmPhrase}
            required
            className="h-10 flex-1 rounded border px-3"
          />
          <ConfirmSubmitButton confirmMessage="Permanently anonymise this customer?">
            Anonymise
          </ConfirmSubmitButton>
        </form>
      </section>
    </>
  );
}
