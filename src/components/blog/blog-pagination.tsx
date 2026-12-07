import Link from "next/link";

export function BlogPagination({
  page,
  totalPages,
  basePath,
}: {
  page: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;
  const hrefFor = (pageNumber: number) =>
    pageNumber <= 1
      ? basePath
      : `${basePath}${basePath.includes("?") ? "&" : "?"}page=${pageNumber}`;

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className="rounded-full border border-border px-4 py-2 text-sm"
          rel="prev"
        >
          Previous
        </Link>
      ) : null}
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
        <Link
          key={pageNumber}
          href={hrefFor(pageNumber)}
          aria-current={pageNumber === page ? "page" : undefined}
          className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold ${
            pageNumber === page ? "bg-primary text-primary-foreground" : "border border-border"
          }`}
        >
          {pageNumber}
        </Link>
      ))}
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className="rounded-full border border-border px-4 py-2 text-sm"
          rel="next"
        >
          Next
        </Link>
      ) : null}
    </nav>
  );
}
