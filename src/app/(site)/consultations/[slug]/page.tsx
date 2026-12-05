import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { consultationContent, routes } from "@/config";
import { consultationRepository } from "@/repositories/consultations";
import { ConsultationCard } from "@/components/consultations/consultation-card";
import { BookingForm } from "@/components/consultations/booking-form";
import { PriceBlock } from "@/components/shop/price-block";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";

export async function generateStaticParams() {
  const consultations = await consultationRepository.list();
  return consultations.map((consultation) => ({ slug: consultation.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const consultation = await consultationRepository.getBySlug(params.slug);
  return consultation
    ? { title: consultation.name, description: consultation.shortDescription }
    : {};
}

export default async function ConsultationPage({ params }: { params: { slug: string } }) {
  const consultation = await consultationRepository.getBySlug(params.slug);
  if (!consultation) notFound();
  const related = await consultationRepository.listRelated(consultation, 3);

  return (
    <>
      <Section>
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={routes.home}>Home</Link>
            </li>
            <li>/</li>
            <li>
              <Link href={routes.consultations}>Consultations</Link>
            </li>
            <li>/</li>
            <li aria-current="page">{consultation.name}</li>
          </ol>
        </nav>
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <Badge tone="primary">{consultationContent.kindBadges[consultation.kind]}</Badge>
              <Badge>{consultation.durationMinutes} min</Badge>
              <Badge>{consultationContent.modeLabels[consultation.mode]}</Badge>
            </div>
            <h1 className="text-3xl font-bold md:text-4xl">{consultation.name}</h1>
            <PriceBlock
              pricePaise={consultation.pricePaise}
              mrpPaise={null}
              size="lg"
              showTaxNote
            />
            <div className="space-y-4 text-muted-foreground">
              {consultation.description.split(/\n\s*\n/).map((paragraph, index) => (
                <p key={`${index}-${paragraph}`}>{paragraph}</p>
              ))}
            </div>
            {consultation.includes.length ? (
              <div>
                <h2 className="mb-3 text-xl font-semibold">What&apos;s included</h2>
                <ul className="space-y-2">
                  {consultation.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check size={18} className="mt-0.5 shrink-0 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div>
              <h2 className="mb-3 text-xl font-semibold">
                {consultationContent.whatHappensNext.title}
              </h2>
              <ol className="space-y-3">
                {consultationContent.whatHappensNext.steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <Card className="h-fit lg:sticky lg:top-24">
            <CardBody>
              <h2 className="mb-5 text-xl font-semibold">{consultationContent.form.title}</h2>
              <BookingForm
                consultation={{
                  id: consultation.id,
                  kind: consultation.kind,
                  name: consultation.name,
                  pricePaise: consultation.pricePaise,
                  durationMinutes: consultation.durationMinutes,
                }}
              />
            </CardBody>
          </Card>
        </div>
      </Section>
      {related.length ? (
        <Section tone="muted">
          <SectionHeading title="Other consultations" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ConsultationCard key={item.id} consultation={item} headingLevel="h3" />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
