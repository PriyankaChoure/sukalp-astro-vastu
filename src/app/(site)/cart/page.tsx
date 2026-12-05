import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <Section>
      <SectionHeading title="Your cart" />
      <CartView />
    </Section>
  );
}
