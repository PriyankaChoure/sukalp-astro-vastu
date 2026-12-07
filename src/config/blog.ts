export const blogContent = {
  title: "Blog",
  description: "Articles on astrology and Vastu from our team.",
  emptyState: "No articles yet. Please check back soon.",
  comingSoon: "Our blog is coming soon.",
  latestTitle: "Latest from the blog",
  latestDescription: "Recent articles on astrology, Vastu and spiritual wellbeing.",
  readMore: "Read article",
  relatedTitle: "You may also like",
  disclaimer:
    "This article is for general information. Astrology and Vastu guidance is based on traditional principles and is not a guarantee of any outcome or a substitute for professional medical, legal or financial advice.",
  cta: {
    title: "Want guidance for your own situation?",
    description: "Book a one-to-one consultation.",
    label: "Book a Consultation",
    href: "/consultations",
  },
  shareLabel: "Share this article",
} as const;

export const blogSettings = {
  postsPerPage: 9,
  relatedPostsCount: 3,
  wordsPerMinute: 200,
  revalidateSeconds: 60,
  apiVersion: "2024-10-01",
  reservedSlugs: ["category", "rss", "feed", "page", "studio"],
} as const;
