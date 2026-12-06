import { requireAdmin } from "@/lib/admin/auth";
import { listWebhookProblems } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { DataTable } from "@/components/admin/data-table";
import { retryWebhookAction } from "@/app/admin/_actions/webhooks";
import { SubmitButton } from "@/components/admin/submit-button";
export const dynamic = "force-dynamic";
export default async function WebhooksPage() {
  await requireAdmin();
  const events = await listWebhookProblems();
  return (
    <>
      <PageHeader title="Webhook problems" />
      <DataTable headers={["Event", "Type", "Received", "Status", "Payload", "Retry"]}>
        {events.map((e) => {
          const preview = JSON.stringify(e.payload).slice(0, 2000);
          return (
            <tr key={e.id}>
              <td className="px-4 py-3">{e.eventId}</td>
              <td className="px-4 py-3">{e.eventType}</td>
              <td className="px-4 py-3">{e.receivedAt.toLocaleString("en-IN")}</td>
              <td className="px-4 py-3">
                {e.error ?? (e.processedAt ? "Processed" : "Unprocessed")}
              </td>
              <td className="max-w-md px-4 py-3">
                <pre className="whitespace-pre-wrap break-all text-xs">{preview}</pre>
              </td>
              <td className="px-4 py-3">
                <form action={retryWebhookAction as never}>
                  <input type="hidden" name="eventId" value={e.id} />
                  <SubmitButton>Retry</SubmitButton>
                </form>
              </td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
