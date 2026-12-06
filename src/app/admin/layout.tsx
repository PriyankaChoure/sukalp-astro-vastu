import type { Metadata } from "next";
import { getAdminSession } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) return <>{children}</>;
  return <AdminShell>{children}</AdminShell>;
}
