import type { Metadata } from "next";
import { consultationContent } from "@/config";
import { lookupDownloadLink } from "@/services/deliverables";
import { formatDateTimeIst } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/ui/section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: consultationContent.downloads.title,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

function sizeLabel(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default async function DownloadPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { e?: string };
}) {
  const result = await lookupDownloadLink(params.token);
  if (result.status === "invalid") {
    return (
      <Section>
        <SectionHeading title={consultationContent.downloads.invalid.title} />
        <p>{consultationContent.downloads.invalid.message}</p>
      </Section>
    );
  }
  if (result.status === "revoked") {
    return (
      <Section>
        <SectionHeading title={consultationContent.downloads.revoked.title} />
        <p>{consultationContent.downloads.revoked.message}</p>
      </Section>
    );
  }
  if (result.status === "expired") {
    return (
      <Section>
        <SectionHeading title={consultationContent.downloads.expired.title} />
        <p>{consultationContent.downloads.expired.message}</p>
      </Section>
    );
  }
  if (searchParams.e === "limit") {
    return (
      <Section>
        <SectionHeading title={consultationContent.downloads.limitReached.title} />
        <p>{consultationContent.downloads.limitReached.message}</p>
      </Section>
    );
  }

  return (
    <Section>
      <SectionHeading
        title={consultationContent.downloads.title}
        description={consultationContent.downloads.intro}
      />
      <h2 className="mb-4 text-xl font-semibold">{result.booking.consultationName}</h2>
      <ul className="space-y-3">
        {result.files.map((file) => (
          <li
            key={file.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
          >
            <div>
              <p className="font-semibold">{file.fileName}</p>
              <p className="text-sm text-muted-foreground">
                {file.kind === "RECORDING"
                  ? "Recording"
                  : file.kind === "REPORT_PDF"
                    ? "PDF report"
                    : "Other"}{" "}
                · {sizeLabel(file.sizeBytes)}
              </p>
            </div>
            <ButtonLink href={`/download/${params.token}/${file.id}`} size="sm" variant="outline">
              Download
            </ButtonLink>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted-foreground">
        Available until {formatDateTimeIst(result.link.expiresAt)} ·{" "}
        {Math.max(0, result.link.maxDownloads - result.link.downloadCount)} downloads remaining
      </p>
      <p className="mt-4 text-sm">
        Need help? Contact us through the email or WhatsApp details provided with your consultation.
      </p>
    </Section>
  );
}
