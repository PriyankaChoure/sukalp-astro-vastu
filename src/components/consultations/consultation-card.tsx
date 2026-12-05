import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PriceBlock } from "@/components/shop/price-block";
import { consultationContent, routes } from "@/config";
import type { Consultation } from "@/types/catalog";

export function ConsultationCard({
  consultation,
  headingLevel = "h2",
}: {
  consultation: Consultation;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Card>
      <CardBody className="flex h-full flex-col">
        <Badge tone="primary" className="mb-3 self-start">
          {consultationContent.kindBadges[consultation.kind]}
        </Badge>
        <Heading className="text-xl font-semibold">{consultation.name}</Heading>
        <p className="mt-3 text-sm text-muted-foreground">{consultation.shortDescription}</p>
        <div className="mt-4 flex gap-3 text-sm">
          <span>{consultation.durationMinutes} min</span>
          <span>{consultationContent.modeLabels[consultation.mode]}</span>
        </div>
        <div className="mt-5">
          <PriceBlock pricePaise={consultation.pricePaise} mrpPaise={null} size="sm" showTaxNote />
        </div>
        <ButtonLink
          href={routes.consultation(consultation.slug)}
          variant="outline"
          fullWidth
          className="mt-auto pt-4"
        >
          View and book
        </ButtonLink>
      </CardBody>
    </Card>
  );
}
