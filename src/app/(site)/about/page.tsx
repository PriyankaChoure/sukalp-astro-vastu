import Image from "next/image";
import { aboutContent } from "@/config";
import { CtaBand } from "@/components/marketing/cta-band";
import { Card, CardBody } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";

export default function AboutPage() {
  return (
    <>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h1 className="text-4xl md:text-5xl">{aboutContent.title}</h1>
            <p className="mt-5 text-lg text-muted-foreground">{aboutContent.intro}</p>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
            <Image
              src={aboutContent.image.src}
              alt={aboutContent.image.alt}
              width={800}
              height={800}
              className="h-full w-full object-cover"
              priority
            />
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <article className="mx-auto max-w-3xl">
          <SectionHeading title={aboutContent.story.title} />
          <div className="space-y-4 text-lg leading-8 text-foreground/90">
            {aboutContent.story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </article>
      </Section>

      <Section>
        <SectionHeading title={aboutContent.values.title} align="center" />
        <div className="grid gap-6 md:grid-cols-3">
          {aboutContent.values.items.map((item) => (
            <Card key={item.title}>
              <CardBody>
                <h2 className="text-xl">{item.title}</h2>
                <p className="mt-3 text-muted-foreground">{item.description}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </Section>

      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <SectionHeading title={aboutContent.credentials.title} />
          <ul className="list-disc space-y-3 pl-6 text-foreground/90">
            {aboutContent.credentials.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBand
        title={aboutContent.closingCta.title}
        description={aboutContent.closingCta.description}
        cta={aboutContent.closingCta.cta}
      />
    </>
  );
}
