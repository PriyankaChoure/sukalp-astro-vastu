import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("db") !== "1") {
    return NextResponse.json({ ok: true, env: env.NODE_ENV });
  }

  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, env: env.NODE_ENV, db: "up" });
  } catch {
    return NextResponse.json({ ok: false, db: "down" }, { status: 503 });
  }
}
