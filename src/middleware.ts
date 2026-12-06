import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, ADMIN_COOKIE_NAME } from "@/lib/admin/session";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isApi = pathname.startsWith("/api/admin/");
  const login = pathname === "/admin/login";
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const secret = process.env.AUTH_SECRET ?? "";
  const session = token && secret ? await verifySessionToken(token, secret) : null;

  if (login && session) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if (!session && !login) {
    if (isApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const nextUrl = new URL("/admin/login", request.url);
    nextUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(nextUrl);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
