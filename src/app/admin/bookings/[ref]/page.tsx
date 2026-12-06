import { requireAdmin } from "@/lib/admin/auth";
import { getBookingDetail } from "@/services/admin/queries";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { SubmitButton } from "@/components/admin/submit-button";
import { DeliverableUploader } from "@/components/admin/deliverable-uploader";
import { adminSettings } from "@/config/admin";
import {
  scheduleBookingAction,
  bookingStatusAction,
  deliverFilesAction,
  deleteFileAction,
} from "@/app/admin/_actions/bookings";
import { toIstDateTimeLocal } from "@/lib/admin/rules";
import { formatInr } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function BookingDetail({ params }: { params: { ref: string } }) {
  await requireAdmin();
  const booking = await getBookingDetail(params.ref);
  if (!booking) return notFound();
  return (
    <>
      <PageHeader title={`Booking ${booking.ref}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded border p-5">
          <h2 className="mb-3 text-lg">Summary</h2>
          <p>
            <StatusBadge status={booking.status} />
          </p>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <b>Customer:</b> {booking.contactName}
            </div>
            <div>
              <b>Email:</b> {booking.contactEmail}
            </div>
            <div>
              <b>WhatsApp:</b>{" "}
              <a className="text-primary" href={`https://wa.me/${booking.contactWhatsapp}`}>
                {booking.contactWhatsapp}
              </a>
            </div>
            <div>
              <b>Consultation:</b> {booking.consultationName}
            </div>
            <div>
              <b>Amount:</b> {formatInr(booking.amountPaise)}
            </div>
          </dl>
        </section>
        <section className="rounded border p-5">
          <h2 className="mb-3 text-lg">Sensitive details</h2>
          <p className="whitespace-pre-wrap text-sm">{booking.question}</p>
          <pre className="mt-3 max-h-64 overflow-auto rounded bg-muted p-3 text-xs">
            {JSON.stringify(booking.details, null, 2)}
          </pre>
          {booking.floorPlanKey ? (
            <p className="mt-2 text-sm">Floor plan key: {booking.floorPlanKey}</p>
          ) : null}
        </section>
      </div>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Schedule</h2>
        <form action={scheduleBookingAction as never} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="bookingId" value={booking.id} />
          <label className="text-sm">
            Date and time (IST)
            <input
              type="datetime-local"
              name="scheduledAt"
              defaultValue={booking.scheduledAt ? toIstDateTimeLocal(booking.scheduledAt) : ""}
              required
              className="mt-1 h-10 w-full rounded border px-3"
            />
          </label>
          <label className="text-sm">
            Meeting link
            <input
              name="meetingLink"
              defaultValue={booking.meetingLink ?? ""}
              className="mt-1 h-10 w-full rounded border px-3"
            />
          </label>
          <label className="text-sm md:col-span-2">
            Admin notes
            <textarea
              name="adminNotes"
              defaultValue={booking.adminNotes ?? ""}
              className="mt-1 min-h-24 w-full rounded border px-3 py-2"
            />
          </label>
          <SubmitButton>Save only</SubmitButton>
          <button
            type="submit"
            name="notify"
            value="true"
            className="rounded bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Save and notify customer
          </button>
        </form>
      </section>
      <section className="mt-6 flex gap-3">
        <form action={bookingStatusAction as never}>
          <input type="hidden" name="bookingId" value={booking.id} />
          <input type="hidden" name="to" value="COMPLETED" />
          <ConfirmSubmitButton confirmMessage="Mark this booking completed?">
            Mark completed
          </ConfirmSubmitButton>
        </form>
        <form action={bookingStatusAction as never}>
          <input type="hidden" name="bookingId" value={booking.id} />
          <input type="hidden" name="to" value="CANCELLED" />
          <ConfirmSubmitButton confirmMessage="Cancel booking? This does not refund the payment.">
            Cancel booking
          </ConfirmSubmitButton>
        </form>
      </section>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Files</h2>
        {booking.files.map((file) => (
          <div key={file.id} className="flex items-center justify-between border-b py-2">
            <span>
              {file.kind} · {file.fileName}
            </span>
            <form action={deleteFileAction as never}>
              <input type="hidden" name="fileId" value={file.id} />
              <input type="hidden" name="bookingId" value={booking.id} />
              <ConfirmSubmitButton confirmMessage="Delete this file?">Delete</ConfirmSubmitButton>
            </form>
          </div>
        ))}
        <DeliverableUploader bookingId={booking.id} maxBytes={adminSettings.maxServerUploadBytes} />
        <form action={deliverFilesAction as never} className="mt-3">
          <input type="hidden" name="bookingId" value={booking.id} />
          <SubmitButton>Send files to customer</SubmitButton>
        </form>
      </section>
      <section className="mt-6">
        <a
          className="rounded border px-4 py-2 text-sm"
          href={`/api/admin/invoice?type=booking&id=${booking.id}`}
        >
          Invoice PDF
        </a>
      </section>
      <section className="mt-6 rounded border p-5">
        <h2 className="mb-3 text-lg">Payments</h2>
        {booking.payments.map((payment) => (
          <p key={payment.id} className="text-sm">
            {payment.razorpayOrderId} · {payment.status} · {formatInr(payment.amountPaise)}
          </p>
        ))}
      </section>
    </>
  );
}
