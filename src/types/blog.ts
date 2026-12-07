import type { PortableTextBlock } from "@portabletext/types";
import type { SanityImageSource } from "@sanity/image-url";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string;
  image: SanityImageSource | null;
  imageAlt: string;
  categories: { title: string; slug: string }[];
  authorName: string;
  authorImage: SanityImageSource | null;
  readingTime: number;
};

export type Post = PostSummary & {
  body: PortableTextBlock[];
  seoTitle: string | null;
  seoDescription: string | null;
  author: {
    name: string;
    role: string | null;
    bio: string | null;
    image: SanityImageSource | null;
  };
};

export type BlogCategory = { title: string; slug: string; count: number };
