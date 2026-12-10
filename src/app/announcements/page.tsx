import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Megaphone, Search, X } from "lucide-react";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";
import { AnnouncementFeaturedCard } from "@/components/announcements/AnnouncementFeaturedCard";
import { AnnouncementsHero } from "@/components/announcements/AnnouncementsHero";
import { Pagination } from "@/components/announcements/Pagination";
import {
  ANNOUNCEMENTS_PAGE_SIZE,
  sanitizeSearchTerm,
} from "@/lib/announcements";
import { sanitizeText } from "@/lib/security";
import {
  getAnnouncementSettings,
  getLiveAnnouncementBadges,
  getLiveAnnouncementsRange,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Announcements",
  description:
    "Latest SARIF announcements: events, webinars, calls for papers, deadlines, results and notices.",
};

type SearchParams = { [key: string]: string | string[] | undefined };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parsePage(value: string | string[] | undefined): number {
  const page = Math.trunc(Number(first(value)));
  return Number.isFinite(page) && page >= 1 && page <= 10000 ? page : 1;
}

/**
 * Page 1 without filters opens with one wide "featured" card (pinned, else
 * newest) followed by a full grid, so it holds one extra item.
 */
function pageWindow(page: number, withFeatured: boolean) {
  const size = ANNOUNCEMENTS_PAGE_SIZE;
  if (!withFeatured) {
    const from = (page - 1) * size;
    return { from, to: from + size - 1 };
  }
  if (page === 1) return { from: 0, to: size }; // featured + one full grid
  const from = size + 1 + (page - 2) * size;
  return { from, to: from + size - 1 };
}

function countPages(total: number, withFeatured: boolean): number {
  const size = ANNOUNCEMENTS_PAGE_SIZE;
  if (!withFeatured) return Math.max(1, Math.ceil(total / size));
  return total <= size + 1 ? 1 : 1 + Math.ceil((total - size - 1) / size);
}

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const page = parsePage(sp.page);
  const q = sanitizeSearchTerm(first(sp.q));
  const badge = sanitizeText(first(sp.badge), 30);
  const filtering = Boolean(q || badge);
  const withFeatured = !filtering;

  const { from, to } = pageWindow(page, withFeatured);
  const [{ items, total }, settings, badges] = await Promise.all([
    getLiveAnnouncementsRange(from, to, { q, badge }),
    getAnnouncementSettings(),
    getLiveAnnouncementBadges(),
  ]);
  const totalPages = countPages(total, withFeatured);

  // A page number past the end (e.g. an old link) is a real 404. Supabase
  // returns an error (no rows, no count) for an offset past the end.
  if ((total > 0 && page > totalPages) || (page > 1 && items.length === 0)) {
    notFound();
  }

  const featured = withFeatured && page === 1 ? items[0] : undefined;
  const gridItems = featured ? items.slice(1) : items;
  const keepParams: Record<string, string> = {};
  if (q) keepParams.q = q;
  if (badge) keepParams.badge = badge;

  const chipHref = (label?: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (label) params.set("badge", label);
    const qs = params.toString();
    return qs ? `/announcements?${qs}` : "/announcements";
  };

  const chipClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-body text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
      active
        ? "border-navy bg-navy text-gold-light"
        : "border-soft-grey bg-white text-navy hover:border-gold"
    }`;

  const allCount = badges.reduce((n, b) => n + b.count, 0);
  const countClass = (active: boolean) =>
    `rounded-full px-1.5 py-px text-[10px] ${active ? "bg-white/15" : "bg-navy/10"}`;

  return (
    <main id="main-content" className="bg-ivory text-charcoal">
      <AnnouncementsHero
        eyebrow={settings.eyebrow}
        title={settings.page_heading_plain}
        highlight={settings.page_heading_highlight}
        subtitle={settings.page_subtitle}
      />

      <section
        aria-label="All announcements"
        className="mx-auto w-full max-w-[1380px] px-5 py-10 sm:px-6 sm:py-14 lg:px-10"
      >
        {/* Toolbar: search + badge filters */}
        <div className="flex flex-col gap-4 rounded-card border border-soft-grey bg-white p-4 shadow-card sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <form
            action="/announcements"
            method="get"
            role="search"
            className="relative w-full lg:max-w-sm"
          >
            {badge && <input type="hidden" name="badge" value={badge} />}
            <label htmlFor="announcement-search" className="sr-only">
              Search announcements
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
              aria-hidden="true"
            />
            <input
              id="announcement-search"
              type="search"
              name="q"
              defaultValue={q}
              maxLength={60}
              placeholder="Search announcements…"
              className="w-full rounded-button border border-soft-grey bg-ivory/40 py-2.5 pl-10 pr-24 font-body text-sm text-navy placeholder:text-charcoal/45 focus:border-gold focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-[6px] bg-navy px-3.5 py-1.5 font-body text-xs font-semibold text-white hover:bg-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Search
            </button>
          </form>

          {badges.length > 0 && (
            <nav
              aria-label="Filter by type"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] lg:flex-wrap lg:justify-end lg:overflow-visible lg:pb-0"
            >
              <Link href={chipHref()} className={chipClass(!badge)} aria-current={!badge ? "page" : undefined}>
                All
                <span className={countClass(!badge)}>
                  {allCount}
                </span>
              </Link>
              {badges.map((b) => (
                <Link
                  key={b.label}
                  href={chipHref(b.label)}
                  className={chipClass(badge === b.label)}
                  aria-current={badge === b.label ? "page" : undefined}
                >
                  {b.label}
                  <span className={countClass(badge === b.label)}>
                    {b.count}
                  </span>
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* Result summary */}
        {filtering && (
          <div className="mt-6 flex flex-wrap items-center gap-2 font-body text-sm text-charcoal/75">
            <span>
              <span className="font-semibold text-navy">{total}</span> result
              {total === 1 ? "" : "s"}
              {q && (
                <>
                  {" "}for &ldquo;<span className="font-semibold text-navy">{q}</span>&rdquo;
                </>
              )}
              {badge && (
                <>
                  {" "}in <span className="font-semibold text-navy">{badge}</span>
                </>
              )}
            </span>
            <Link
              href="/announcements"
              className="inline-flex items-center gap-1 rounded-full border border-soft-grey bg-white px-2.5 py-1 text-xs font-semibold text-navy hover:border-gold"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear
            </Link>
          </div>
        )}

        {items.length === 0 ? (
          <div className="mx-auto mt-10 max-w-lg rounded-card border border-dashed border-gold/50 bg-white px-6 py-14 text-center shadow-card">
            <Megaphone className="mx-auto h-9 w-9 text-gold/60" aria-hidden="true" />
            <p className="mt-3 font-heading text-lg font-semibold text-navy">
              {filtering ? "No announcements match your search" : "No announcements right now"}
            </p>
            <p className="mt-1 font-body text-sm text-charcoal/70">
              {filtering
                ? "Try a different word or clear the filters."
                : "Please check back soon for events and updates."}
            </p>
            <Link
              href={filtering ? "/announcements" : "/"}
              className="mt-5 inline-flex rounded-button bg-gold px-5 py-2.5 font-body text-xs font-semibold text-navy-dark hover:bg-gold-light"
            >
              {filtering ? "Show all announcements" : "Back to Home"}
            </Link>
          </div>
        ) : (
          <>
            {featured && (
              <div className="mt-8">
                <AnnouncementFeaturedCard item={featured} />
              </div>
            )}

            {gridItems.length > 0 && (
              <>
                {featured && (
                  <div className="mb-6 mt-12 flex items-center gap-4">
                    <h2 className="font-heading text-2xl font-semibold text-navy sm:text-[1.75rem]">
                      More <span className="text-gold">Updates</span>
                    </h2>
                    <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-gold/50 to-transparent" />
                  </div>
                )}
                <div
                  className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 ${
                    featured ? "" : "mt-8"
                  }`}
                >
                  {gridItems.map((item) => (
                    <AnnouncementCard key={item.id} item={item} />
                  ))}
                </div>
              </>
            )}

            <Pagination page={page} totalPages={totalPages} params={keepParams} />

            {totalPages > 1 && (
              <p className="mt-4 text-center font-body text-xs text-charcoal/55">
                Page {page} of {totalPages}
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
