import { getRefundPolicy } from "@/content/legal/refunds";
import { LegalDocumentView } from "@/components/legal/legal-document";

const document = getRefundPolicy();

export const metadata = {
  title: document.title,
  description: document.description,
};

export default function RefundAndCancellationPage() {
  return <LegalDocumentView document={document} />;
}
