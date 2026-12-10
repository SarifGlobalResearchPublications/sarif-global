import Link from "next/link";
import { ArrowRight, CalendarDays, Megaphone } from "lucide-react";
import { AnnouncementBadges } from "@/components/announcements/AnnouncementBadges";
import { AnnouncementCard } from "@/components/announcements/AnnouncementCard";
import { AnnouncementImage } from "@/components/announcements/AnnouncementImage";
import {
  announcementExcerpt,
  formatAnnouncementDate,
} from "@/lib/announcements";
import type { AnnouncementHomeLayout, LiveAnnouncement } from "@/types/cms";

/**
 * Homepage "Latest Announcements". Featured layout: the pinned announcement
 * (or, with nothing pinned, the newest) is a big card and the rest a compact
 * list. Grid layout: all cards the same size. Links to the full paginated
 * page. Renders nothing when there are no live announcements.
 */
export function AnnouncementsSection({
  items,
  total,
  layout = "featured",
  eyebrow,
  headingPlain,
  headingHighlight,
  subtitle,
}: {
  items: readonly LiveAnnouncement[];
  total: number;
  layout?: AnnouncementHomeLayout;
  eyebrow: string;
  headingPlain: string;
  headingHighlight: string;
  subtitle: string;
}) {
  if (items.length === 0) return null;

  const [featured, ...rest] = items;
  // Featured layout: the first item is shown big. Items are ordered pinned
  // first, then newest, so that is the pinned one or else the newest one.
  const showFeatured = layout === "featured";
  const viewAllLabel =
    total > items.length ? `View all ${total} announcements` : "View all announcements";

  return (
    <section
      id="announcements"
      aria-labelledby="announcements-heading"
      className="relative scroll-mt-20 overflow-hidden bg-white py-12 sm:py-16 lg:scroll-mt-[5.25rem]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-[1380px] px-5 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:justify-between md:text-left">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-3">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-body text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-[13px]">
                {eyebrow}
              </span>
            </div>
            <h2
              id="announcements-heading"
              className="mt-2.5 font-heading text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.015em] text-navy sm:mt-3 sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              {headingPlain}
              {headingPlain && headingHighlight ? " " : null}
              {headingHighlight && (
                <span className="text-gold">{headingHighlight}</span>
              )}
            </h2>
            {subtitle && (
              <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/75 sm:text-base">
                {subtitle}
              </p>
            )}
          </div>

          <Link
            href="/announcements"
            className="hidden shrink-0 items-center gap-2 rounded-button border border-navy/20 bg-white px-5 py-2.5 font-body text-xs font-semibold uppercase tracking-wider text-navy transition-colors hover:border-gold hover:bg-gold hover:text-navy-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:inline-flex"
          >
            {viewAllLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!showFeatured ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {items.map((item) => (
              <AnnouncementCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
        <div
          className={`mt-8 grid grid-cols-1 gap-5 sm:mt-10 lg:gap-6 ${
            rest.length > 0 ? "lg:grid-cols-12" : ""
          }`}
        >
          {/* Featured */}
          <article
            className={`group relative flex flex-col overflow-hidden rounded-card border border-soft-grey bg-white shadow-card transition-all duration-300 hover:border-gold/60 hover:shadow-card-hover ${
              rest.length > 0 ? "lg:col-span-7" : ""
            }`}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-ivory">
              <AnnouncementImage
                item={featured}
                sizes="(min-width: 1024px) 760px, 100vw"
                iconClassName="h-14 w-14"
              />
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <AnnouncementBadges item={featured} />
                <span className="inline-flex items-center gap-1.5 font-body text-xs font-medium text-charcoal/60">
                  <CalendarDays className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <time dateTime={featured.published_at}>
                    {formatAnnouncementDate(featured.published_at)}
                  </time>
                </span>
              </div>
              <h3 className="mt-3 font-heading text-xl font-bold leading-snug text-navy sm:text-2xl">
                <Link
                  href={`/announcements/${featured.slug}`}
                  className="line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-gold"
                >
                  {featured.title}
                </Link>
              </h3>
              <p className="mt-2.5 line-clamp-3 font-body text-sm leading-relaxed text-charcoal/75 sm:text-[15px]">
                {announcementExcerpt(featured, 260)}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-body text-xs font-semibold uppercase tracking-wider text-gold transition-colors group-hover:text-navy">
                Read full announcement
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </article>

          {/* Compact list */}
          {rest.length > 0 && (
            <ul className="flex flex-col gap-3 lg:col-span-5" role="list">
              {rest.map((item) => (
                <li key={item.id} className="flex-1">
                  <article className="group relative flex h-full items-center gap-4 rounded-card border border-soft-grey bg-white p-3.5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-card-hover sm:p-4">
                    <div className="relative aspect-[16/9] w-28 shrink-0 overflow-hidden rounded-lg bg-ivory sm:w-40">
                      <AnnouncementImage
                        item={item}
                        sizes="160px"
                        iconClassName="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <AnnouncementBadges item={item} size="sm" />
                      <h3 className="mt-1.5 font-heading text-[15px] font-bold leading-snug text-navy sm:text-base">
                        <Link
                          href={`/announcements/${item.slug}`}
                          className="line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-gold"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <span className="mt-1.5 inline-flex items-center gap-1 font-body text-[11.5px] font-medium text-charcoal/60">
                        <CalendarDays className="h-3 w-3 text-gold" aria-hidden="true" />
                        <time dateTime={item.published_at}>
                          {formatAnnouncementDate(item.published_at)}
                        </time>
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
        )}

        <div className="mt-7 flex justify-center md:hidden">
          <Link
            href="/announcements"
            className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-5 py-3 font-body text-xs font-semibold uppercase tracking-wider text-navy-dark shadow-gold transition-colors hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy sm:w-auto"
          >
            {viewAllLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
