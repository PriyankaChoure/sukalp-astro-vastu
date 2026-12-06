import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable } from "@/components/admin/data-table";
export const dynamic = "force-dynamic";
export default async function ActivityPage() {
  await requireAdmin();
  const logs = await db.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <PageHeader title="Activity" />
      <DataTable headers={["Time", "Action", "Entity", "ID", "Details", "IP"]}>
        {logs.map((l) => (
          <tr key={l.id}>
            <td className="px-4 py-3">{l.createdAt.toLocaleString("en-IN")}</td>
            <td className="px-4 py-3">{l.action}</td>
            <td className="px-4 py-3">{l.entityType}</td>
            <td className="px-4 py-3">{l.entityId}</td>
            <td className="max-w-md truncate px-4 py-3">
              {l.details ? JSON.stringify(l.details) : "—"}
            </td>
            <td className="px-4 py-3">{l.ip ?? "—"}</td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
