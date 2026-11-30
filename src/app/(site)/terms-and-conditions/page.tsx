import { getTerms } from "@/content/legal/terms";
import { LegalDocumentView } from "@/components/legal/legal-document";

const document = getTerms();

export const metadata = {
  title: document.title,
  description: document.description,
};

export default function TermsAndConditionsPage() {
  return <LegalDocumentView document={document} />;
}
