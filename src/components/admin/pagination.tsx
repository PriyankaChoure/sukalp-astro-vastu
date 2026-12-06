import Link from "next/link";
export function Pagination({
  pageInfo,
  basePath,
  preserve,
}: {
  pageInfo: { page: number; hasPrev: boolean; hasNext: boolean };
  basePath: string;
  preserve: Record<string, string | undefined>;
}) {
  const href = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(preserve).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("page", String(page));
    return `${basePath}?${params}`;
  };
  return (
    <div className="mt-4 flex gap-2">
      {pageInfo.hasPrev ? (
        <Link className="rounded border px-3 py-2 text-sm" href={href(pageInfo.page - 1)}>
          Previous
        </Link>
      ) : null}
      {pageInfo.hasNext ? (
        <Link className="rounded border px-3 py-2 text-sm" href={href(pageInfo.page + 1)}>
          Next
        </Link>
      ) : null}
    </div>
  );
}
