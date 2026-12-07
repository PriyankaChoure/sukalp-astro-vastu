import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogContent, blogSettings } from "@/config/blog";
import { routes } from "@/config/routes";
import { formatBlogDate } from "@/lib/blog";
import { blogRepository } from "@/repositories/blog";
import { isSanityConfigured } from "@/sanity/config";
import { imageUrl } from "@/sanity/image";
import { AuthorBox } from "@/components/blog/author-box";
import { PostBody } from "@/components/blog/post-body";
import { PostCard } from "@/components/blog/post-card";
import { ShareLinks } from "@/components/blog/share-links";
import { CtaBand } from "@/components/marketing/cta-band";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";

export const revalidate = blogSettings.revalidateSeconds;

export async function generateStaticParams() {
  if (!isSanityConfigured()) return [];
  return (await blogRepository.listSlugs()).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await blogRepository.getPostBySlug(params.slug);
  if (!post) return {};
  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.authorName],
      ...(post.image ? { images: [imageUrl(post.image, 1200, 630)] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await blogRepository.getPostBySlug(params.slug);
  if (!post) notFound();
  const related = await blogRepository.listRelated(post, blogSettings.relatedPostsCount);

  return (
    <>
      <Section>
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <Link href={routes.blog} className="hover:text-primary">
            Blog
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{post.title}</span>
        </nav>
        <div className="mx-auto max-w-3xl">
          {post.categories.length ? (
            <div className="mb-4 flex flex-wrap gap-2">
              {post.categories.map((category) => (
                <Badge tone="primary" key={category.slug}>
                  {category.title}
                </Badge>
              ))}
            </div>
          ) : null}
          <h1 className="text-4xl md:text-5xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {post.authorName ? <span>{post.authorName}</span> : null}
            {post.authorName ? <span aria-hidden="true">-</span> : null}
            <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
            <span aria-hidden="true">-</span>
            <span>{post.readingTime} min read</span>
          </div>
          {post.image ? (
            <div className="relative mt-8 aspect-video overflow-hidden rounded-lg bg-muted">
              <Image
                src={imageUrl(post.image, 1200, 675)}
                alt={post.imageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}
          <p className="mt-8 text-xl leading-8 text-muted-foreground">{post.excerpt}</p>
          <div className="mt-8">
            <PostBody body={post.body} />
          </div>
          <p className="mt-10 text-sm leading-6 text-muted-foreground">{blogContent.disclaimer}</p>
          <ShareLinks title={post.title} slug={post.slug} />
          <AuthorBox author={post.author} />
        </div>
      </Section>
      {related.length ? (
        <Section tone="muted">
          <h2 className="mb-8 text-3xl">{blogContent.relatedTitle}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PostCard key={item.id} post={item} headingLevel="h3" />
            ))}
          </div>
        </Section>
      ) : null}
      <CtaBand
        title={blogContent.cta.title}
        description={blogContent.cta.description}
        cta={blogContent.cta}
      />
    </>
  );
}
