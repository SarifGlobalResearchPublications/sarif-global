import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnnouncementBadges } from "@/components/announcements/AnnouncementBadges";
import { AnnouncementImage } from "@/components/announcements/AnnouncementImage";
import {
  announcementDateParts,
  announcementExcerpt,
  formatAnnouncementDate,
} from "@/lib/announcements";
import type { LiveAnnouncement } from "@/types/cms";

/** Calendar-style date block shown on top of the image. */
export function AnnouncementDateBlock({ iso }: { iso: string }) {
  const { day, month } = announcementDateParts(iso);
  return (
    <time
      dateTime={iso}
      aria-label={formatAnnouncementDate(iso)}
      className="flex w-14 flex-col items-center overflow-hidden rounded-lg bg-white text-center shadow-elevated"
    >
      <span className="block w-full bg-gold py-0.5 font-body text-[10px] font-bold uppercase tracking-wider text-navy-dark">
        {month}
      </span>
      <span className="block py-1 font-heading text-xl font-bold leading-none text-navy">
        {day}
      </span>
    </time>
  );
}

/** Grid card used on the /announcements page and homepage grid. Whole card is clickable. */
export function AnnouncementCard({ item }: { item: LiveAnnouncement }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-soft-grey bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-card-hover">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-ivory">
        <AnnouncementImage
          item={item}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-dark/45 to-transparent"
        />
        <div className="absolute bottom-3 left-3">
          <AnnouncementDateBlock iso={item.published_at} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="min-h-[1.375rem]">
          <AnnouncementBadges item={item} size="sm" />
        </div>

        <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-navy transition-colors group-hover:text-navy-dark">
          <Link
            href={`/announcements/${item.slug}`}
            className="line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-gold"
          >
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 font-body text-sm leading-relaxed text-charcoal/75">
          {announcementExcerpt(item)}
        </p>

        <div className="mt-auto pt-5">
          <span className="flex items-center gap-1.5 border-t border-soft-grey/80 pt-4 font-body text-xs font-semibold uppercase tracking-wider text-gold transition-colors group-hover:text-navy">
            Read more
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
