import { requireAdmin } from "@/lib/admin/auth";
import { listOrders } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { SearchForm } from "@/components/admin/search-form";
import { TabLinks } from "@/components/admin/tab-links";
import { DataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/admin/pagination";
import { formatInr } from "@/lib/money";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  await requireAdmin();
  const d = await listOrders(searchParams ?? {});
  return (
    <>
      <PageHeader title="Orders" />
      <SearchForm q={d.q} placeholder="Search order, customer or WhatsApp" />
      <TabLinks
        basePath="/admin/orders"
        tabs={["to-ship", "shipped", "delivered", "unpaid", "cancelled", "all"]}
        active={d.tab}
        q={d.q}
      />
      <DataTable headers={["Ref", "Customer", "Items", "Total", "Status", "Created"]}>
        {d.orders.map((o) => (
          <tr key={o.id}>
            <td className="px-4 py-3">
              <Link className="text-primary" href={`/admin/orders/${o.ref}`}>
                {o.ref}
              </Link>
            </td>
            <td className="px-4 py-3">{o.contactName}</td>
            <td className="px-4 py-3">{o.items?.length ?? ""}</td>
            <td className="px-4 py-3">{formatInr(o.totalPaise)}</td>
            <td className="px-4 py-3">
              <StatusBadge status={o.status} />
            </td>
            <td className="px-4 py-3">
              {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata" }).format(o.createdAt)}
            </td>
          </tr>
        ))}
      </DataTable>
      <Pagination
        pageInfo={d.pageInfo}
        basePath="/admin/orders"
        preserve={{ tab: d.tab, q: d.q }}
      />
    </>
  );
}
