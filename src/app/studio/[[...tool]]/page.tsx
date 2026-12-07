import { isSanityConfigured } from "@/sanity/config";
import type { Metadata, Viewport } from "next";
import { StudioClient } from "./StudioClient";

export const metadata: Metadata = { title: "Studio" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const dynamic = "force-static";

export default function StudioPage() {
  if (!isSanityConfigured()) {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <h1 className="text-3xl">Set up Sanity Studio</h1>
        <ol className="mt-6 list-decimal space-y-3 pl-6">
          <li>Create a project at sanity.io/manage.</li>
          <li>Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.</li>
          <li>Add the website origin to the project CORS origins.</li>
          <li>Restart the development server, then open /studio again.</li>
        </ol>
      </main>
    );
  }
  return <StudioClient />;
}
