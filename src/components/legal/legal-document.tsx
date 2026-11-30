import { legalSettings } from "@/config";
import { type LegalDocument } from "@/types/legal";
import { Section } from "@/components/ui/section";

export function LegalDocumentView({ document }: { document: LegalDocument }) {
  return (
    <Section>
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl md:text-4xl">{document.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: {legalSettings.lastUpdated}
        </p>
        {!legalSettings.reviewed && process.env.NODE_ENV !== "production" ? (
          <div
            role="note"
            className="mt-6 rounded-md border border-warning bg-warning-soft p-4 text-sm text-foreground"
          >
            Draft template. Have a legal professional review this page, then set
            legalSettings.reviewed to true.
          </div>
        ) : null}
        {document.intro ? <p className="mt-8 text-lg">{document.intro}</p> : null}
        <div className="mt-8 space-y-8">
          {document.sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-xl">
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-7 text-foreground/90">
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-foreground/90">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </article>
    </Section>
  );
}
