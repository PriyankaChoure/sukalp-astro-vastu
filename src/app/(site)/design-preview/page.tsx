import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { theme } from "@/config";
import { Section, SectionHeading } from "@/components/ui/section";
import { Container } from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { FormField, Input, Select, Textarea } from "@/components/ui/form";

export const metadata: Metadata = {
  title: "Design preview",
  robots: { index: false, follow: false },
};

function flattenColors(value: unknown, prefix = ""): { name: string; value: string }[] {
  if (typeof value === "string") return [{ name: prefix, value }];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, nested]) =>
    flattenColors(nested, prefix ? `${prefix}.${key}` : key),
  );
}

export default function DesignPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const swatches = flattenColors(theme.colors);

  return (
    <>
      <Section tone="primary">
        <SectionHeading
          as="h1"
          align="center"
          eyebrow="Design system"
          title="Module 2 preview"
          description="Core colors, typography, controls, cards, and form elements."
        />
        <div className="text-center">
          <ButtonLink href="/" variant="secondary" size="lg">
            Back to home
          </ButtonLink>
        </div>
      </Section>

      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="Colors" title="Theme palette" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {swatches.map((swatch) => (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="h-20" style={{ backgroundColor: swatch.value }} />
                <div className="p-3 text-xs">
                  <p className="font-semibold">{swatch.name}</p>
                  <p className="mt-1 text-muted-foreground">{swatch.value}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <SectionHeading eyebrow="Typography" title="Headings and text" />
        <h1 className="text-5xl">Heading 1</h1>
        <h2 className="mt-6 text-3xl">Heading 2</h2>
        <h3 className="mt-4 text-2xl">Heading 3</h3>
        <p className="mt-6">Body text with the configured body font.</p>
        <p className="mt-2 text-muted-foreground">Muted supporting text.</p>
      </Section>

      <Section tone="muted">
        <SectionHeading eyebrow="Buttons" title="Variants and sizes" />
        <div className="flex flex-wrap items-center gap-3">
          {(["primary", "secondary", "outline", "ghost"] as const).map((variant) => (
            <div key={variant} className="flex items-center gap-2">
              {(["sm", "md", "lg"] as const).map((size) => (
                <Button key={size} variant={variant} size={size}>
                  {variant} {size}
                </Button>
              ))}
            </div>
          ))}
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Badges" title="Status tones" />
        <div className="flex flex-wrap gap-3">
          {(["neutral", "primary", "success", "warning", "danger"] as const).map((tone) => (
            <Badge key={tone} tone={tone}>
              {tone}
            </Badge>
          ))}
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeading eyebrow="Cards" title="Content samples" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardBody>
              <Badge tone="primary">Consultation</Badge>
              <h3 className="mt-4 text-2xl">Vastu Review</h3>
              <p className="mt-2 text-muted-foreground">A complete review of your home layout.</p>
              <p className="mt-6 text-2xl font-semibold text-primary">₹2,499</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <FormField label="Full name" htmlFor="name" required>
                <Input id="name" name="name" required placeholder="Enter your name" />
              </FormField>
              <FormField
                label="Email"
                htmlFor="email"
                error="Please enter a valid email address."
                className="mt-5"
              >
                <Input
                  id="email"
                  name="email"
                  type="email"
                  aria-invalid="true"
                  defaultValue="invalid@"
                />
              </FormField>
              <FormField
                label="Consultation type"
                htmlFor="type"
                hint="Choose the guidance you need."
                className="mt-5"
              >
                <Select id="type" name="type" defaultValue="" aria-describedby="type-hint">
                  <option value="" disabled>
                    Select a type
                  </option>
                  <option value="vastu">Vastu</option>
                  <option value="astrology">Astrology</option>
                </Select>
              </FormField>
              <FormField label="Message" htmlFor="message" className="mt-5">
                <Textarea id="message" name="message" placeholder="How can we help?" />
              </FormField>
            </CardBody>
          </Card>
        </div>
      </Section>
    </>
  );
}
