import { getPrivacyPolicy } from "@/content/legal/privacy";
import { LegalDocumentView } from "@/components/legal/legal-document";

const document = getPrivacyPolicy();

export const metadata = {
  title: document.title,
  description: document.description,
};

export default function PrivacyPolicyPage() {
  return <LegalDocumentView document={document} />;
}
