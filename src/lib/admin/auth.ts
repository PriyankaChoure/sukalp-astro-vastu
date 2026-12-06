import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminSettings } from "@/config/admin";
import { adminRoutes } from "@/config/routes";
import { createSessionToken, verifySessionToken, ADMIN_COOKIE_NAME } from "./session";

function authSecret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured");
  return value;
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token, authSecret());
}

export async function requireAdmin(): Promise<{ email: string }> {
  const session = await getAdminSession();
  if (!session) redirect(adminRoutes.login);
  return session;
}

export async function setAdminSession(email: string): Promise<void> {
  const token = await createSessionToken({
    email,
    authSecret: authSecret(),
    hours: adminSettings.sessionHours,
  });
  cookies().set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: adminSettings.sessionHours * 3600,
  });
}

export async function clearAdminSession(): Promise<void> {
  cookies().set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
