import { z } from "zod";
import { blogSettings } from "@/config/blog";
import { buildPageInfo, readingTimeMinutes } from "@/lib/blog";
import { isSanityConfigured } from "@/sanity/config";
import { sanityFetch } from "@/sanity/client";
import {
  categories,
  latestPosts,
  postBySlug,
  postSlugs,
  postsCount,
  postsPage,
  relatedPosts,
} from "@/sanity/queries";
import type { BlogCategory, Post, PostSummary } from "@/types/blog";

export type Fetcher = (query: string, params: Record<string, unknown>) => Promise<unknown>;

const summarySchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  publishedAt: z.string(),
  image: z.unknown().nullable().optional(),
  alt: z.string().optional(),
  categories: z
    .array(z.object({ title: z.string(), slug: z.string() }))
    .optional()
    .default([]),
  author: z.object({ name: z.string(), image: z.unknown().nullable().optional() }).optional(),
  wordCount: z.number().optional(),
});

const categorySchema = z.object({ title: z.string(), slug: z.string(), count: z.number() });

function mapSummary(value: unknown): PostSummary | null {
  const result = summarySchema.safeParse(value);
  if (!result.success) {
    console.warn("Dropping invalid blog post returned by Sanity", result.error);
    return null;
  }
  const data = result.data;
  const imageRecord = data.image as { alt?: string } | null | undefined;
  return {
    id: data._id,
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    publishedAt: data.publishedAt,
    image: data.image as PostSummary["image"],
    imageAlt: typeof imageRecord?.alt === "string" ? imageRecord.alt : "",
    categories: data.categories,
    authorName: data.author?.name ?? "",
    authorImage: (data.author?.image as PostSummary["authorImage"]) ?? null,
    readingTime: readingTimeMinutes(data.wordCount ?? 0),
  };
}

export interface BlogRepository {
  listPosts(input: { page: number; categorySlug?: string }): Promise<{
    posts: PostSummary[];
    total: number;
    page: number;
    totalPages: number;
  }>;
  getPostBySlug(slug: string): Promise<Post | null>;
  listSlugs(): Promise<{ slug: string }[]>;
  listCategories(): Promise<BlogCategory[]>;
  listRelated(post: PostSummary, limit: number): Promise<PostSummary[]>;
  listLatest(limit: number): Promise<PostSummary[]>;
}

export function createBlogRepository(fetcher: Fetcher, configured: boolean): BlogRepository {
  if (!configured) {
    return {
      listPosts: async () => ({ posts: [], total: 0, page: 1, totalPages: 1 }),
      getPostBySlug: async () => null,
      listSlugs: async () => [],
      listCategories: async () => [],
      listRelated: async () => [],
      listLatest: async () => [],
    };
  }

  return {
    async listPosts({ page, categorySlug }) {
      const category = categorySlug ?? "";
      const countRaw = await fetcher(postsCount, { category });
      const total = typeof countRaw === "number" ? countRaw : 0;
      const pageInfo = buildPageInfo({ page, pageSize: blogSettings.postsPerPage, total });
      const raw = await fetcher(postsPage, { category, from: pageInfo.from, to: pageInfo.to });
      const posts = Array.isArray(raw)
        ? raw.map(mapSummary).filter((post): post is PostSummary => post !== null)
        : [];
      return { posts, total, page: pageInfo.page, totalPages: pageInfo.totalPages };
    },
    async getPostBySlug(slug) {
      const raw = await fetcher(postBySlug, { slug });
      const summary = mapSummary(raw);
      if (!summary) return null;
      const record = z
        .object({
          body: z.array(z.unknown()).optional().default([]),
          seoTitle: z.string().nullable().optional(),
          seoDescription: z.string().nullable().optional(),
          author: z
            .object({
              name: z.string(),
              role: z.string().nullable().optional(),
              bio: z.string().nullable().optional(),
              image: z.unknown().nullable().optional(),
            })
            .optional(),
        })
        .safeParse(raw);
      if (!record.success) {
        console.warn("Dropping invalid blog post details returned by Sanity", record.error);
        return null;
      }
      return {
        ...summary,
        body: record.data.body as Post["body"],
        seoTitle: record.data.seoTitle ?? null,
        seoDescription: record.data.seoDescription ?? null,
        author: {
          name: record.data.author?.name ?? summary.authorName,
          role: record.data.author?.role ?? null,
          bio: record.data.author?.bio ?? null,
          image: (record.data.author?.image as Post["author"]["image"]) ?? null,
        },
      };
    },
    async listSlugs() {
      const raw = await fetcher(postSlugs, {});
      if (!Array.isArray(raw)) return [];
      return raw.flatMap((item) => {
        const result = z.object({ slug: z.string() }).safeParse(item);
        return result.success ? [result.data] : [];
      });
    },
    async listCategories() {
      const raw = await fetcher(categories, {});
      if (!Array.isArray(raw)) return [];
      return raw.flatMap((item) => {
        const result = categorySchema.safeParse(item);
        return result.success ? [result.data] : [];
      });
    },
    async listRelated(post, limit) {
      const categorySlugs = post.categories.map((category) => category.slug);
      const raw = await fetcher(relatedPosts, { slug: post.slug, categorySlugs, limit });
      if (!Array.isArray(raw)) return [];
      return raw
        .map(mapSummary)
        .filter((item): item is PostSummary => item !== null)
        .filter((item) => item.slug !== post.slug)
        .slice(0, limit);
    },
    async listLatest(limit) {
      const raw = await fetcher(latestPosts, { limit });
      if (!Array.isArray(raw)) return [];
      return raw
        .map(mapSummary)
        .filter((item): item is PostSummary => item !== null)
        .slice(0, limit);
    },
  };
}

export const blogRepository = createBlogRepository(
  (query, params) => sanityFetch(query, params),
  isSanityConfigured(),
);
