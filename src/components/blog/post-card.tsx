import Image from "next/image";
import Link from "next/link";
import { blogContent } from "@/config/blog";
import { routes } from "@/config/routes";
import { formatBlogDate } from "@/lib/blog";
import { imageUrl } from "@/sanity/image";
import type { PostSummary } from "@/types/blog";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";

export function PostCard({ post, headingLevel }: { post: PostSummary; headingLevel: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <Card className="group h-full overflow-hidden">
      <Link href={routes.blogPost(post.slug)} className="block">
        <div className="relative aspect-video overflow-hidden bg-muted">
          {post.image ? (
            <Image
              src={imageUrl(post.image, 800, 450)}
              alt={post.imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="absolute inset-0" aria-hidden="true" />
          )}
        </div>
      </Link>
      <CardBody>
        {post.categories.length ? (
          <div className="mb-3 flex flex-wrap gap-2">
            {post.categories.slice(0, 3).map((category) => (
              <Badge tone="primary" key={category.slug}>
                {category.title}
              </Badge>
            ))}
          </div>
        ) : null}
        <Heading className="text-xl">
          <Link href={routes.blogPost(post.slug)} className="hover:text-primary">
            {post.title}
          </Link>
        </Heading>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {post.authorName ? <span>{post.authorName}</span> : null}
          {post.authorName ? <span aria-hidden="true">-</span> : null}
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
          <span aria-hidden="true">-</span>
          <span>{post.readingTime} min read</span>
        </div>
        <Link
          href={routes.blogPost(post.slug)}
          className="mt-5 inline-block text-sm font-semibold text-primary"
        >
          {blogContent.readMore}
        </Link>
      </CardBody>
    </Card>
  );
}
