import Link from "next/link";
export function TabLinks({
  basePath,
  tabs,
  active,
  q,
}: {
  basePath: string;
  tabs: readonly string[];
  active: string;
  q?: string;
}) {
  return (
    <nav className="mb-4 flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const params = new URLSearchParams({ tab });
        if (q) params.set("q", q);
        return (
          <Link
            key={tab}
            href={`${basePath}?${params}`}
            className={`rounded-full border px-3 py-1 text-sm ${active === tab ? "bg-primary text-primary-foreground" : "hover:bg-primary-soft"}`}
          >
            {tab.replaceAll("-", " ")}
          </Link>
        );
      })}
    </nav>
  );
}
