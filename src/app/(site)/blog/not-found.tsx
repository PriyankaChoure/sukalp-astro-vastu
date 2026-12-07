import Link from "next/link";
import { routes } from "@/config/routes";
import { Section } from "@/components/ui/section";

export default function BlogNotFound() {
  return (
    <Section>
      <h1 className="text-3xl">Page not found</h1>
      <Link href={routes.blog} className="mt-5 inline-block font-semibold text-primary">
        Back to the blog
      </Link>
    </Section>
  );
}
