import Link from "next/link";
import { logoutAction } from "@/app/admin/_actions/logout";

const items = [
  ["Dashboard", "/admin"],
  ["Bookings", "/admin/bookings"],
  ["Orders", "/admin/orders"],
  ["Customers", "/admin/customers"],
  ["Payments", "/admin/payments"],
  ["Webhooks", "/admin/webhooks"],
  ["Activity", "/admin/activity"],
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="bg-card hidden border-r p-4 lg:block">
        <Link href="/admin" className="block pb-6 text-lg font-bold text-primary">
          Sukalp Admin
        </Link>
        <nav className="space-y-1">
          {items.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="block rounded px-3 py-2 text-sm hover:bg-primary-soft"
            >
              {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="mt-6">
          <button className="w-full rounded border px-3 py-2 text-sm">Log out</button>
        </form>
      </aside>
      <div>
        <nav className="bg-card flex overflow-x-auto border-b px-3 lg:hidden">
          {items.map(([label, href]) => (
            <Link key={href} href={href} className="whitespace-nowrap px-3 py-3 text-sm">
              {label}
            </Link>
          ))}
          <form action={logoutAction}>
            <button className="whitespace-nowrap px-3 py-3 text-sm">Log out</button>
          </form>
        </nav>
        <main className="mx-auto max-w-7xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
