import { clientEnv } from "@/lib/env.client";

export function isSanityConfigured() {
  return Boolean(clientEnv.sanityProjectId && clientEnv.sanityDataset);
}
