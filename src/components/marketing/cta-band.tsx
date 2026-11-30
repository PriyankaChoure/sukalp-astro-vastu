import { type ComponentProps } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export function CtaBand({
  title,
  description,
  cta,
}: {
  title: string;
  description: string;
  cta: { label: string; href: ComponentProps<typeof ButtonLink>["href"] };
}) {
  return (
    <Section tone="primary">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl md:text-4xl">{title}</h2>
        <p className="mt-4 text-lg opacity-80">{description}</p>
        <ButtonLink href={cta.href} variant="secondary" size="lg" className="mt-8">
          {cta.label}
        </ButtonLink>
      </div>
    </Section>
  );
}
