import Link from "next/link";

export default function Pagination({
  currentPage,
  totalPages,
  basePath,
}: {
  currentPage: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (page: number) =>
    page === 1 ? basePath : `${basePath}page/${page}/`;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Paginación"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          rel="prev"
          className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-sm font-semibold text-bc-ink transition hover:border-bc-sky hover:text-bc-sky-deep"
        >
          ← Anterior
        </Link>
      )}

      {pages.map((p) => {
        const active = p === currentPage;
        return (
          <Link
            key={p}
            href={pageHref(p)}
            aria-current={active ? "page" : undefined}
            className={`grid h-10 min-w-[2.5rem] place-items-center rounded-xl border px-3 text-sm font-bold transition ${
              active
                ? "border-bc-sky bg-bc-sky text-white shadow-xs"
                : "border-[var(--line)] bg-white text-bc-ink hover:border-bc-sky hover:text-bc-sky-deep"
            }`}
          >
            {p}
          </Link>
        );
      })}

      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          rel="next"
          className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-sm font-semibold text-bc-ink transition hover:border-bc-sky hover:text-bc-sky-deep"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
