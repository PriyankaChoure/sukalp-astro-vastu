import { defineField, defineType } from "sanity";
import { isReservedBlogSlug } from "@/lib/blog";

export default defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  orderings: [
    {
      title: "Newest published",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Post title",
      type: "string",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) =>
        rule.required().custom((value) => {
          const slug = value?.current;
          return (
            !slug ||
            !isReservedBlogSlug(slug) ||
            "This web address is reserved for a blog system page."
          );
        }),
      description:
        "Do not change this web address after the post is published. It can break saved links and search results.",
    }),
    defineField({
      name: "excerpt",
      title: "Short summary",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required().max(200),
      description: "This summary appears on blog cards and in Google.",
    }),
    defineField({
      name: "mainImage",
      title: "Main image",
      type: "image",
      options: { hotspot: true },
      fields: [
        {
          name: "alt",
          title: "Alternative text",
          type: "string",
          validation: (rule) => rule.required(),
          description: "Describe the image for people who cannot see it.",
        },
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      of: [{ type: "reference", to: [{ type: "category" }] }],
      validation: (rule) => rule.required().min(1).max(3),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Publish date",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
      description: "A future date schedules the post for later.",
    }),
    defineField({
      name: "body",
      title: "Article body",
      type: "blockContent",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seoTitle",
      title: "Google title",
      type: "string",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "seoDescription",
      title: "Google description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(160),
    }),
  ],
  preview: {
    select: {
      title: "title",
      author: "author.name",
      media: "mainImage",
      publishedAt: "publishedAt",
    },
    prepare(selection) {
      return {
        title: selection.title,
        subtitle: String(selection.publishedAt ?? ""),
        media: selection.media,
      };
    },
  },
});
