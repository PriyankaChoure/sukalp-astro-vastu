import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { business, contactContent, site } from "@/config";
import { isValidWhatsAppNumber } from "@/lib/whatsapp-link";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Section, SectionHeading } from "@/components/ui/section";

export default function ContactPage() {
  const phoneLink = site.contact.phone.replace(/\s/g, "");
  const addressLines = [
    business.legalName,
    business.address.line1,
    business.address.line2,
    business.address.city,
    business.address.state,
    business.address.postalCode,
    business.address.country,
  ].filter(Boolean);

  return (
    <Section>
      <div className="mx-auto max-w-4xl">
        <SectionHeading as="h1" title={contactContent.title} description={contactContent.intro} />
        {isValidWhatsAppNumber(site.contact.whatsappNumber) ? (
          <ButtonLink
            href={`https://wa.me/${site.contact.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-8"
          >
            Chat on WhatsApp
          </ButtonLink>
        ) : null}
        <div className="grid gap-5 sm:grid-cols-2">
          <Card>
            <CardBody>
              <Mail className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-lg">Email</h2>
              <a
                className="mt-1 inline-block text-primary underline-offset-4 hover:underline"
                href={`mailto:${site.contact.email}`}
              >
                {site.contact.email}
              </a>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <Phone className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-lg">Phone</h2>
              <a
                className="mt-1 inline-block text-primary underline-offset-4 hover:underline"
                href={`tel:${phoneLink}`}
              >
                {site.contact.phone}
              </a>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <Clock className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-lg">Working hours</h2>
              <p className="mt-1 text-muted-foreground">{site.contact.hours}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <MapPin className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-lg">Address</h2>
              <address className="mt-1 not-italic text-muted-foreground">
                {addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </CardBody>
          </Card>
        </div>
        <p className="mt-8 text-muted-foreground">{contactContent.replyNote}</p>
        <div className="mt-8 rounded-lg bg-muted p-6">
          <h2 className="text-xl">What to share</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground">
            {contactContent.whatToShare.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
