import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogContent } from "@/config/blog";
import { routes } from "@/config/routes";
import { blogRepository } from "@/repositories/blog";
import { isSanityConfigured } from "@/sanity/config";
import { BlogCategoryNav } from "@/components/blog/blog-category-nav";
import { BlogPagination } from "@/components/blog/blog-pagination";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/ui/section";

export async function generateStaticParams() {
  if (!isSanityConfigured()) return [];
  return (await blogRepository.listCategories()).map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const categories = await blogRepository.listCategories();
  const category = categories.find((item) => item.slug === params.slug);
  return category ? { title: `${category.title} | Blog` } : {};
}

export default async function BlogCategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { page?: string };
}) {
  const categories = await blogRepository.listCategories();
  const category = categories.find((item) => item.slug === params.slug);
  if (!category) notFound();
  const pageNumber = Number(searchParams.page ?? 1);
  const result = await blogRepository.listPosts({
    page: Number.isFinite(pageNumber) ? pageNumber : 1,
    categorySlug: params.slug,
  });
  const basePath = routes.blogCategory(params.slug);

  return (
    <Section>
      <SectionHeading title={category.title} description={blogContent.description} as="h1" />
      <BlogCategoryNav categories={categories} activeSlug={params.slug} />
      {result.posts.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.posts.map((post) => (
              <PostCard key={post.id} post={post} headingLevel="h2" />
            ))}
          </div>
          <BlogPagination page={result.page} totalPages={result.totalPages} basePath={basePath} />
        </>
      ) : (
        <p className="text-muted-foreground">{blogContent.emptyState}</p>
      )}
    </Section>
  );
}
