import { groq } from "next-sanity";

const postSummary = groq`
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  "image": mainImage{asset, alt, hotspot, crop},
  "categories": categories[]->{title, "slug": slug.current},
  "author": author->{name, "image": image{asset, alt}},
  "wordCount": length(string::split(pt::text(body), " "))
`;

export const postsPage = groq`
  *[_type == "post" && defined(slug.current) && publishedAt <= now()
    && ($category == "" || $category in categories[]->slug.current)]
  | order(publishedAt desc)[$from...$to] {
    ${postSummary}
  }
`;

export const postsCount = groq`
  count(*[_type == "post" && defined(slug.current) && publishedAt <= now()
    && ($category == "" || $category in categories[]->slug.current)])
`;

export const postBySlug = groq`
  *[_type == "post" && slug.current == $slug && publishedAt <= now()][0] {
    ${postSummary},
    body,
    seoTitle,
    seoDescription,
    "author": author->{name, role, bio, "image": image{asset, alt}}
  }
`;

export const postSlugs = groq`
  *[_type == "post" && defined(slug.current) && publishedAt <= now()]{
    "slug": slug.current
  }
`;

export const categories = groq`
  *[_type == "category" && count(*[_type == "post" && publishedAt <= now() && references(^._id)]) > 0]
  | order(title asc) {
    title,
    "slug": slug.current,
    "count": count(*[_type == "post" && publishedAt <= now() && references(^._id)])
  }
`;

export const relatedPosts = groq`
  *[_type == "post" && slug.current != $slug && publishedAt <= now()
    && count(categories[]->slug.current[@ in $categorySlugs]) > 0]
  | order(publishedAt desc)[0...$limit] {
    ${postSummary}
  }
`;

export const latestPosts = groq`
  *[_type == "post" && defined(slug.current) && publishedAt <= now()]
  | order(publishedAt desc)[0...$limit] {
    ${postSummary}
  }
`;
