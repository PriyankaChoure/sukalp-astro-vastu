import { getShippingPolicy } from "@/content/legal/shipping-policy";
import { LegalDocumentView } from "@/components/legal/legal-document";

const document = getShippingPolicy();

export const metadata = {
  title: document.title,
  description: document.description,
};

export default function ShippingPolicyPage() {
  return <LegalDocumentView document={document} />;
}
