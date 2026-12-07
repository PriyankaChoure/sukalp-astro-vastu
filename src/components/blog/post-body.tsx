import Image from "next/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import type { PortableTextBlock } from "@portabletext/types";
import { safeHref } from "@/lib/blog";
import { imageUrl } from "@/sanity/image";

export function PostBody({ body }: { body: PortableTextBlock[] }) {
  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => <p className="my-5 leading-7 text-foreground">{children}</p>,
      h2: ({ children }) => <h2 className="mb-4 mt-10 text-3xl">{children}</h2>,
      h3: ({ children }) => <h3 className="mb-3 mt-8 text-2xl">{children}</h3>,
      blockquote: ({ children }) => (
        <blockquote className="my-6 border-l-4 border-primary pl-5 italic text-muted-foreground">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul className="my-5 list-disc space-y-2 pl-6">{children}</ul>,
      number: ({ children }) => <ol className="my-5 list-decimal space-y-2 pl-6">{children}</ol>,
    },
    marks: {
      strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
      em: ({ children }) => <em>{children}</em>,
      underline: ({ children }) => <span className="underline">{children}</span>,
      link: ({ value, children }) => {
        const href = safeHref(value?.href);
        if (!href) return <>{children}</>;
        const external = href.startsWith("http:");
        return (
          <a
            href={href}
            className="text-primary underline"
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {children}
          </a>
        );
      },
    },
    types: {
      image: ({ value }) => {
        const alt = typeof value?.alt === "string" ? value.alt : "";
        const caption = typeof value?.caption === "string" ? value.caption : null;
        return (
          <figure className="my-8">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
              <Image
                src={imageUrl(value, 1200)}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
            {caption ? (
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                {caption}
              </figcaption>
            ) : null}
          </figure>
        );
      },
    },
  };
  return (
    <div className="text-base">
      <PortableText value={body} components={components} />
    </div>
  );
}
