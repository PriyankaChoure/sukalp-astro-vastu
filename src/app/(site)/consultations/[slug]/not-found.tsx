import { routes } from "@/config";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

export default function ConsultationNotFound() {
  return (
    <Section>
      <h1 className="text-3xl font-bold">Consultation not found</h1>
      <ButtonLink href={routes.consultations} className="mt-6">
        View consultations
      </ButtonLink>
    </Section>
  );
}
