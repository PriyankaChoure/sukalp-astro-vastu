import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { clientEnv } from "@/lib/env.client";

const builder = createImageUrlBuilder({
  projectId: clientEnv.sanityProjectId,
  dataset: clientEnv.sanityDataset,
});

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

export function imageUrl(source: SanityImageSource, width: number, height?: number) {
  let image = urlFor(source).width(width).fit("crop").auto("format");
  if (height) image = image.height(height);
  return image.url();
}
