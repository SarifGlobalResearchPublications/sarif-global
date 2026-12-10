import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Page numbers to show, with "…" gaps, e.g. 1 … 4 5 6 … 12. */
function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function Pagination({
  page,
  totalPages,
  params = {},
}: {
  page: number;
  totalPages: number;
  /** Extra query params to keep (search, badge filter). */
  params?: Record<string, string>;
}) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const query = new URLSearchParams(params);
    if (p > 1) query.set("page", String(p));
    const qs = query.toString();
    return qs ? `/announcements?${qs}` : "/announcements";
  };

  const arrow =
    "inline-flex h-10 items-center gap-1 rounded-button border px-3 font-body text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
  const enabled = "border-navy/20 bg-white text-navy hover:border-gold hover:bg-gold hover:text-navy-dark";
  const disabled = "cursor-not-allowed border-soft-grey bg-white text-charcoal/35";

  return (
    <nav
      aria-label="Announcements pages"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={`${arrow} ${enabled}`}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Prev
        </Link>
      ) : (
        <span aria-disabled="true" className={`${arrow} ${disabled}`}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Prev
        </span>
      )}

      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="px-1 font-body text-sm text-charcoal/50"
          >
            …
          </span>
        ) : p === page ? (
          <span
            key={p}
            aria-current="page"
            className="inline-flex h-10 min-w-10 items-center justify-center rounded-button bg-navy px-3 font-body text-sm font-semibold text-white"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-label={`Page ${p}`}
            className="inline-flex h-10 min-w-10 items-center justify-center rounded-button border border-navy/20 bg-white px-3 font-body text-sm font-semibold text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {p}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className={`${arrow} ${enabled}`}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={`${arrow} ${disabled}`}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
