import { createClient } from "next-sanity";
import { blogSettings } from "@/config/blog";
import { clientEnv } from "@/lib/env.client";
import { isSanityConfigured } from "./config";

export const sanityClient = isSanityConfigured()
  ? createClient({
      projectId: clientEnv.sanityProjectId,
      dataset: clientEnv.sanityDataset,
      apiVersion: blogSettings.apiVersion,
      useCdn: true,
      perspective: "published",
    })
  : null;

export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  options: { revalidate?: number; tags?: string[] } = {},
): Promise<T> {
  if (!isSanityConfigured()) {
    throw new Error(
      "Sanity is not configured. Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.",
    );
  }
  if (!sanityClient) {
    throw new Error("Sanity client could not be initialized.");
  }
  return sanityClient.fetch(query, params, {
    next: {
      revalidate: options.revalidate ?? blogSettings.revalidateSeconds,
      tags: options.tags ?? ["blog"],
    },
  });
}
