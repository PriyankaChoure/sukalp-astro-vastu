import { requireAdmin } from "@/lib/admin/auth";
import { listCustomers } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { SearchForm } from "@/components/admin/search-form";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/admin/pagination";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function CustomersPage({
  searchParams,
}: {
  searchParams?: Record<string, string>;
}) {
  await requireAdmin();
  const d = await listCustomers(searchParams ?? {});
  return (
    <>
      <PageHeader title="Customers" />
      <SearchForm q={d.q} placeholder="Search name, email or WhatsApp" />
      <DataTable headers={["Name", "Email", "WhatsApp", "Opted in", "Created"]}>
        {d.customers.map((c) => (
          <tr key={c.id}>
            <td className="px-4 py-3">
              <Link className="text-primary" href={`/admin/customers/${c.id}`}>
                {c.name}
              </Link>
            </td>
            <td className="px-4 py-3">{c.email}</td>
            <td className="px-4 py-3">{c.whatsappNumber}</td>
            <td className="px-4 py-3">{c.whatsappOptIn ? "Yes" : "No"}</td>
            <td className="px-4 py-3">{c.createdAt.toLocaleDateString("en-IN")}</td>
          </tr>
        ))}
      </DataTable>
      <Pagination pageInfo={d.pageInfo} basePath="/admin/customers" preserve={{ q: d.q }} />
    </>
  );
}
