import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { revalidatePath, revalidateTag } from "next/cache";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Revalidation secret is not configured" }, { status: 500 });
  }
  const parsed = await parseBody(request, env.SANITY_REVALIDATE_SECRET);
  if (parsed.isValidSignature !== true) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  revalidateTag("blog");
  revalidatePath("/blog", "page");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/blog/category/[slug]", "page");
  revalidatePath("/", "page");
  return NextResponse.json({ ok: true });
}
