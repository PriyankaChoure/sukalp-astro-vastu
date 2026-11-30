import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./container";

type SectionProps = ComponentProps<"section"> & {
  tone?: "default" | "muted" | "primary";
  containerClassName?: string;
};

export function Section({
  id,
  tone = "default",
  className,
  containerClassName,
  children,
}: SectionProps) {
  const toneClass =
    tone === "muted" ? "bg-muted" : tone === "primary" ? "bg-hero text-white" : "bg-background";
  return (
    <section id={id} className={cn("py-14 md:py-section", toneClass, className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("mb-10 max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider opacity-80">{eyebrow}</p>
      ) : null}
      <Heading className="text-3xl md:text-4xl">{title}</Heading>
      {description ? <p className="mt-4 text-lg opacity-80">{description}</p> : null}
    </div>
  );
}
