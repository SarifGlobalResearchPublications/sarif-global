import Link from "next/link";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { AnnouncementBadges } from "@/components/announcements/AnnouncementBadges";
import { AnnouncementImage } from "@/components/announcements/AnnouncementImage";
import {
  announcementExcerpt,
  formatAnnouncementDate,
} from "@/lib/announcements";
import type { LiveAnnouncement } from "@/types/cms";

/** Wide spotlight card at the top of /announcements: image left, text right. */
export function AnnouncementFeaturedCard({ item }: { item: LiveAnnouncement }) {
  return (
    <article className="group relative grid overflow-hidden rounded-card border border-gold/40 bg-white shadow-card transition-all duration-300 hover:border-gold hover:shadow-card-hover lg:grid-cols-[1.15fr_1fr]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-ivory lg:aspect-auto lg:min-h-[340px]">
        <AnnouncementImage
          item={item}
          sizes="(min-width: 1024px) 720px, 100vw"
          iconClassName="h-14 w-14"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-navy/90 px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-wider text-gold-light shadow-sm backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {item.is_pinned ? "Featured" : "Latest"}
        </span>
      </div>

      <div className="relative flex flex-col p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-2xl"
        />
        <AnnouncementBadges item={item} />

        <h2 className="mt-4 font-heading text-2xl font-bold leading-snug text-navy sm:text-[1.9rem]">
          <Link
            href={`/announcements/${item.slug}`}
            className="line-clamp-3 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-gold"
          >
            {item.title}
          </Link>
        </h2>

        <span className="mt-3 inline-flex items-center gap-1.5 font-body text-sm font-medium text-charcoal/65">
          <CalendarDays className="h-4 w-4 text-gold" aria-hidden="true" />
          <time dateTime={item.published_at}>
            {formatAnnouncementDate(item.published_at)}
          </time>
        </span>

        <p className="mt-4 line-clamp-4 font-body text-[15px] leading-relaxed text-charcoal/80">
          {announcementExcerpt(item, 320)}
        </p>

        <span className="mt-auto inline-flex w-fit items-center gap-2 pt-6 font-body text-xs font-semibold uppercase tracking-wider">
          <span className="inline-flex items-center gap-2 rounded-button bg-gold px-5 py-3 text-navy-dark shadow-gold transition-colors group-hover:bg-gold-light">
            Read full announcement
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </span>
      </div>
    </article>
  );
}
