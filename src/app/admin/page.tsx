import { requireAdmin } from "@/lib/admin/auth";
import { getDashboardStats } from "@/services/admin/queries";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { formatInr } from "@/lib/money";
import Link from "next/link";

export const dynamic = "force-dynamic";
export default async function Dashboard() {
  await requireAdmin();
  const data = await getDashboardStats();
  return (
    <>
      <PageHeader title="Dashboard" description="Operations overview" />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Awaiting scheduling" value={data.awaitingScheduling} />
        <StatCard label="Orders to ship" value={data.ordersToShip} />
        <StatCard label="Pending 24h" value={data.pendingPayments24h} />
        <StatCard label="Revenue 30d" value={formatInr(data.revenue.last30DaysPaise)} />
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg">Upcoming sessions</h2>
        <div className="space-y-2">
          {data.upcoming.map((booking) => (
            <Link
              key={booking.id}
              href={`/admin/bookings/${booking.ref}`}
              className="block rounded border p-3"
            >
              <b>{booking.ref}</b> · {booking.consultationName} ·{" "}
              {booking.scheduledAt
                ? new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata" }).format(
                    booking.scheduledAt,
                  )
                : ""}
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg">Attention</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded border p-4">
            Overdue sessions: {data.attention.overdueSessions.length}
          </div>
          <div className="rounded border p-4">
            Completed missing files: {data.attention.completedWithoutFiles.length}
          </div>
          <div className="rounded border p-4">
            Refund problems: {data.attention.refundProblems.length}
          </div>
          <div className="rounded border p-4">
            Failed notifications: {data.attention.failedNotifications}
          </div>
          <Link className="rounded border p-4" href="/admin/webhooks">
            Webhook problems: {data.attention.webhookProblems.length}
          </Link>
        </div>
      </section>
    </>
  );
}
