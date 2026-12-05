import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/ui/section";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <Section>
      <SectionHeading title="Checkout" />
      <CheckoutView />
    </Section>
  );
}
