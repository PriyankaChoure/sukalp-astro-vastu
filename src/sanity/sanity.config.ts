import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { clientEnv } from "@/lib/env.client";
import { site } from "@/config/site";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

export default defineConfig({
  name: "default",
  title: `${site.name} Studio`,
  projectId: clientEnv.sanityProjectId,
  dataset: clientEnv.sanityDataset,
  basePath: "/studio",
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
});
