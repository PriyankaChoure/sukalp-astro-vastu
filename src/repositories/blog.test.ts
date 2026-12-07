import { describe, expect, it, vi } from "vitest";
import { createBlogRepository, type Fetcher } from "./blog";

describe("blog repository", () => {
  it("returns empty results without fetching when not configured", async () => {
    const fetcher = vi.fn<Fetcher>();
    const repository = createBlogRepository(fetcher, false);
    expect(await repository.listLatest(3)).toEqual([]);
    expect(await repository.listPosts({ page: 1 })).toEqual({
      posts: [],
      total: 0,
      page: 1,
      totalPages: 1,
    });
    expect(await repository.getPostBySlug("missing")).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("maps valid summaries and calculates reading time", async () => {
    const fetcher: Fetcher = async () => [
      {
        _id: "post-1",
        title: "A useful article",
        slug: "a-useful-article",
        excerpt: "A summary",
        publishedAt: "2026-12-05T10:00:00Z",
        image: { alt: "A temple" },
        categories: [{ title: "Astrology", slug: "astrology" }],
        author: { name: "Priya", image: null },
        wordCount: 401,
      },
    ];
    const repository = createBlogRepository(fetcher, true);
    const posts = await repository.listLatest(3);
    expect(posts).toHaveLength(1);
    expect(posts[0]?.readingTime).toBe(3);
  });

  it("drops invalid items", async () => {
    const fetcher: Fetcher = async () => [
      { _id: "bad", title: 42 },
      {
        _id: "good",
        title: "Good",
        slug: "good",
        excerpt: "Summary",
        publishedAt: "2026-12-05",
        categories: [],
        author: { name: "Author" },
        wordCount: 10,
      },
    ];
    const repository = createBlogRepository(fetcher, true);
    const posts = await repository.listLatest(5);
    expect(posts).toHaveLength(1);
  });

  it("passes page slices and category to listPosts", async () => {
    const fetcher = vi.fn<Fetcher>(async (query) => (query.includes("count(") ? 25 : []));
    const repository = createBlogRepository(fetcher, true);
    await repository.listPosts({ page: 2, categorySlug: "vastu" });
    expect(fetcher).toHaveBeenCalledWith(expect.any(String), {
      category: "vastu",
      from: 9,
      to: 18,
    });
  });

  it("returns null for a missing post", async () => {
    const repository = createBlogRepository(async () => null, true);
    expect(await repository.getPostBySlug("missing")).toBeNull();
  });

  it("excludes the current post and respects the related limit", async () => {
    const fetcher: Fetcher = async () => [
      {
        _id: "a",
        title: "A",
        slug: "a",
        excerpt: "A",
        publishedAt: "2026-12-05",
        categories: [],
        author: { name: "Author" },
        wordCount: 1,
      },
      {
        _id: "b",
        title: "B",
        slug: "b",
        excerpt: "B",
        publishedAt: "2026-12-05",
        categories: [],
        author: { name: "Author" },
        wordCount: 1,
      },
    ];
    const repository = createBlogRepository(fetcher, true);
    const post = {
      id: "a",
      title: "A",
      slug: "a",
      excerpt: "A",
      publishedAt: "2026-12-05",
      image: null,
      imageAlt: "",
      categories: [],
      authorName: "Author",
      authorImage: null,
      readingTime: 1,
    };
    expect(await repository.listRelated(post, 1)).toHaveLength(1);
  });
});
