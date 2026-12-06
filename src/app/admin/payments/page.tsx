import { requireAdmin } from "@/lib/admin/auth";
import { listPayments } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { TabLinks } from "@/components/admin/tab-links";
import { DataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/admin/pagination";
import { formatInr } from "@/lib/money";
export const dynamic = "force-dynamic";
export default async function PaymentsPage({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  await requireAdmin();
  const d = await listPayments(searchParams ?? {});
  return (
    <>
      <PageHeader title="Payments" />
      <TabLinks basePath="/admin/payments" tabs={["all", "attention"]} active={d.tab} q={d.q} />
      <DataTable
        headers={[
          "Razorpay order",
          "Razorpay payment",
          "Purpose",
          "Linked ref",
          "Amount",
          "Refunded",
          "Status",
          "Method",
          "Failure",
        ]}
      >
        {d.payments.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3">{p.razorpayOrderId}</td>
            <td className="px-4 py-3">{p.razorpayPaymentId ?? "—"}</td>
            <td className="px-4 py-3">{p.purpose}</td>
            <td className="px-4 py-3">{p.booking?.ref ?? p.order?.ref ?? "—"}</td>
            <td className="px-4 py-3">{formatInr(p.amountPaise)}</td>
            <td className="px-4 py-3">{formatInr(p.refundedAmountPaise)}</td>
            <td className="px-4 py-3">
              <StatusBadge status={p.status} />
            </td>
            <td className="px-4 py-3">{p.method ?? "—"}</td>
            <td className="max-w-xs truncate px-4 py-3">{p.failureReason ?? "—"}</td>
          </tr>
        ))}
      </DataTable>
      <p className="mt-4 text-sm text-muted-foreground">
        Use the Razorpay Dashboard for refunds and detailed payment evidence.
      </p>
      <Pagination pageInfo={d.pageInfo} basePath="/admin/payments" preserve={{ tab: d.tab }} />
    </>
  );
}
