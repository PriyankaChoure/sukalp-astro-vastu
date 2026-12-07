import { blogContent } from "@/config/blog";
import { routes } from "@/config/routes";
import { clientEnv } from "@/lib/env.client";

export function ShareLinks({ title, slug }: { title: string; slug: string }) {
  const url = `${clientEnv.siteUrl}${routes.blogPost(slug)}`;
  const shareText = `${title} ${url}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareText)}`;

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold">{blogContent.shareLabel}</span>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-muted px-4 py-2 text-sm font-semibold hover:bg-primary-soft"
      >
        WhatsApp
      </a>
      <a
        href={emailUrl}
        className="rounded-full bg-muted px-4 py-2 text-sm font-semibold hover:bg-primary-soft"
      >
        Email
      </a>
    </div>
  );
}
