import type { Metadata } from "next";
import { consultationContent } from "@/config";
import { ConsultationCard } from "@/components/consultations/consultation-card";
import { Section, SectionHeading } from "@/components/ui/section";
import { consultationRepository } from "@/repositories/consultations";

export function generateMetadata(): Metadata {
  return {
    title: consultationContent.list.title,
    description: consultationContent.list.description,
  };
}

export default async function ConsultationsPage() {
  const consultations = await consultationRepository.list();
  return (
    <Section>
      <SectionHeading
        as="h1"
        title={consultationContent.list.title}
        description={consultationContent.list.description}
      />
      {(["ASTROLOGY", "VASTU"] as const).map((kind) => {
        const items = consultations.filter((item) => item.kind === kind);
        return (
          <section key={kind} className="mb-12">
            <SectionHeading
              as="h2"
              title={consultationContent.kinds[kind].title}
              description={consultationContent.kinds[kind].description}
            />
            {items.length ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {items.map((consultation) => (
                  <ConsultationCard
                    key={consultation.id}
                    consultation={consultation}
                    headingLevel="h3"
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No consultations available.</p>
            )}
          </section>
        );
      })}
    </Section>
  );
}
