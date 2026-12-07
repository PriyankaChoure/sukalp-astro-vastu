import Link from "next/link";
import { routes } from "@/config/routes";
import { Section } from "@/components/ui/section";

export default function BlogPostNotFound() {
  return (
    <Section>
      <h1 className="text-3xl">Article not found</h1>
      <Link href={routes.blog} className="mt-5 inline-block font-semibold text-primary">
        Back to the blog
      </Link>
    </Section>
  );
}
