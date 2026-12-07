import type { Metadata } from "next";
import { blogContent } from "@/config/blog";
import { routes } from "@/config/routes";
import { blogRepository } from "@/repositories/blog";
import { isSanityConfigured } from "@/sanity/config";
import { BlogCategoryNav } from "@/components/blog/blog-category-nav";
import { BlogPagination } from "@/components/blog/blog-pagination";
import { PostCard } from "@/components/blog/post-card";
import { Section, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  title: blogContent.title,
  description: blogContent.description,
};

export default async function BlogPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!isSanityConfigured()) {
    return (
      <Section>
        <SectionHeading title={blogContent.title} description={blogContent.description} as="h1" />
        <p className="text-muted-foreground">{blogContent.comingSoon}</p>
      </Section>
    );
  }
  const pageNumber = Number(searchParams.page ?? 1);
  const categories = await blogRepository.listCategories();
  const result = await blogRepository.listPosts({
    page: Number.isFinite(pageNumber) ? pageNumber : 1,
  });

  return (
    <Section>
      <SectionHeading title={blogContent.title} description={blogContent.description} as="h1" />
      <BlogCategoryNav categories={categories} activeSlug={null} />
      {result.posts.length ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.posts.map((post) => (
              <PostCard key={post.id} post={post} headingLevel="h2" />
            ))}
          </div>
          <BlogPagination
            page={result.page}
            totalPages={result.totalPages}
            basePath={routes.blog}
          />
        </>
      ) : (
        <p className="text-muted-foreground">{blogContent.emptyState}</p>
      )}
    </Section>
  );
}
