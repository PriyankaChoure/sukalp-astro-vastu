"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyAdminCredentials } from "@/lib/admin/password";
import { setAdminSession } from "@/lib/admin/auth";

export type LoginState = { ok: boolean; message: string };
const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(1024),
});

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limited = await checkRateLimit("adminLogin", ip);
  if (!limited.ok) return { ok: false, message: "Incorrect email or password" };
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, message: "Incorrect email or password" };
  const valid = await verifyAdminCredentials(parsed.data);
  if (!valid) {
    console.warn("Admin login failed");
    return { ok: false, message: "Incorrect email or password" };
  }
  await setAdminSession(parsed.data.email.trim());
  const next = String(formData.get("next") ?? "");
  const safeNext = next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
  redirect(safeNext);
}
