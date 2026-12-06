import { requireAdmin } from "@/lib/admin/auth";
import { listBookings } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { SearchForm } from "@/components/admin/search-form";
import { TabLinks } from "@/components/admin/tab-links";
import { DataTable } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/admin/pagination";
import { formatInr } from "@/lib/money";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function BookingsPage({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  await requireAdmin();
  const data = await listBookings(searchParams ?? {});
  return (
    <>
      <PageHeader title="Bookings" />
      <SearchForm q={data.q} placeholder="Search booking, customer or WhatsApp" />
      <TabLinks
        basePath="/admin/bookings"
        tabs={["needs-scheduling", "scheduled", "completed", "unpaid", "cancelled", "all"]}
        active={data.tab}
        q={data.q}
      />
      <DataTable
        headers={[
          "Ref",
          "Customer",
          "Consultation",
          "Kind",
          "Amount",
          "Status",
          "Scheduled",
          "Created",
        ]}
      >
        {data.bookings.map((b) => (
          <tr key={b.id}>
            <td className="px-4 py-3">
              <Link className="font-medium text-primary" href={`/admin/bookings/${b.ref}`}>
                {b.ref}
              </Link>
            </td>
            <td className="px-4 py-3">{b.contactName}</td>
            <td className="px-4 py-3">{b.consultationName}</td>
            <td className="px-4 py-3">{b.kind}</td>
            <td className="px-4 py-3">{formatInr(b.amountPaise)}</td>
            <td className="px-4 py-3">
              <StatusBadge status={b.status} />
            </td>
            <td className="px-4 py-3">
              {b.scheduledAt
                ? new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata" }).format(
                    b.scheduledAt,
                  )
                : "—"}
            </td>
            <td className="px-4 py-3">
              {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata" }).format(b.createdAt)}
            </td>
          </tr>
        ))}
      </DataTable>
      <Pagination
        pageInfo={data.pageInfo}
        basePath="/admin/bookings"
        preserve={{ tab: data.tab, q: data.q }}
      />
    </>
  );
}
