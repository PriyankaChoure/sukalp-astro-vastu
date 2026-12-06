import { requireAdmin } from "@/lib/admin/auth";
import { getOrderDetail } from "@/services/admin/queries";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { shipOrderAction, deliveredAction, cancelOrderAction } from "@/app/admin/_actions/orders";
import { formatInr } from "@/lib/money";
export const dynamic = "force-dynamic";
export default async function OrderDetail({ params }: { params: { ref: string } }) {
  await requireAdmin();
  const o = await getOrderDetail(params.ref);
  if (!o) return notFound();
  return (
    <>
      <PageHeader title={`Order ${o.ref}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded border p-5">
          <h2 className="mb-3 text-lg">
            Summary <StatusBadge status={o.status} />
          </h2>
          <p>
            {o.contactName} · {o.contactEmail}
          </p>
          <p>
            <a className="text-primary" href={`https://wa.me/${o.contactWhatsapp}`}>
              {o.contactWhatsapp}
            </a>
          </p>
        </section>
        <section className="rounded border p-5">
          <h2 className="mb-3 text-lg">Shipping address</h2>
          <p>
            {o.shippingName}
            <br />
            {o.shippingLine1}
            {o.shippingLine2 ? (
              <>
                <br />
                {o.shippingLine2}
              </>
            ) : null}
            <br />
            {o.shippingCity}, {o.shippingState} {o.shippingPostalCode}
          </p>
        </section>
      </div>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Items</h2>
        {o.items.map((i) => (
          <p key={i.id} className="border-b py-2">
            {i.name} × {i.quantity} · {formatInr(i.lineTotalPaise)}
          </p>
        ))}
      </section>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Ship order</h2>
        <form action={shipOrderAction as never} className="grid gap-3 md:grid-cols-3">
          <input type="hidden" name="orderId" value={o.id} />
          <input
            name="courierName"
            defaultValue={o.courierName ?? ""}
            placeholder="Courier"
            className="h-10 rounded border px-3"
          />
          <input
            name="trackingNumber"
            defaultValue={o.trackingNumber ?? ""}
            placeholder="Tracking number"
            className="h-10 rounded border px-3"
          />
          <input
            name="trackingUrl"
            defaultValue={o.trackingUrl ?? ""}
            placeholder="HTTPS tracking URL"
            className="h-10 rounded border px-3"
          />
          <label className="md:col-span-3">
            <input type="checkbox" name="notify" defaultChecked /> Notify customer
          </label>
          <SubmitButton>Save shipment</SubmitButton>
        </form>
      </section>
      <section className="mt-6 flex gap-3">
        <form action={deliveredAction as never}>
          <input type="hidden" name="orderId" value={o.id} />
          <SubmitButton>Mark delivered</SubmitButton>
        </form>
        <form action={cancelOrderAction as never}>
          <input type="hidden" name="orderId" value={o.id} />
          <ConfirmSubmitButton confirmMessage="Cancel this order?">
            Cancel order
          </ConfirmSubmitButton>
        </form>
        <a className="rounded border px-4 py-2 text-sm" href={`/admin/orders/${o.ref}/label`}>
          Print label
        </a>
        <a
          className="rounded border px-4 py-2 text-sm"
          href={`/api/admin/invoice?type=order&id=${o.id}`}
        >
          Invoice PDF
        </a>
      </section>
    </>
  );
}
