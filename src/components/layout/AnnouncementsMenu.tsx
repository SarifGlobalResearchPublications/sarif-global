"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Megaphone, Pin } from "lucide-react";
import { BADGE_CLASSES, formatAnnouncementDate } from "@/lib/announcements";
import { cn } from "@/lib/cn";
import type { AnnouncementMenuItem } from "@/types/cms";

/**
 * Header megaphone button: a red badge with the number of NEW announcements
 * and a dropdown of the latest ones with a link to the full page.
 */
export function AnnouncementsMenu({
  items,
}: {
  items: readonly AnnouncementMenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const pathname = usePathname();
  const newCount = items.filter((i) => i.is_new).length;
  const onAnnouncements = pathname?.startsWith("/announcements") ?? false;

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label =
    newCount > 0
      ? `Announcements, ${newCount} new`
      : "Announcements";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        title="Announcements"
        className={cn(
          "relative inline-flex h-10 w-10 items-center justify-center rounded-button border bg-white/80 text-navy transition-colors duration-200 hover:border-gold hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
          open || onAnnouncements ? "border-gold bg-white" : "border-soft-grey"
        )}
      >
        <Megaphone className="h-5 w-5" aria-hidden="true" />
        {newCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 font-body text-[10px] font-bold leading-none text-white ring-2 ring-ivory"
          >
            {newCount}
          </span>
        )}
      </button>

      <div
        id={panelId}
        role="region"
        aria-label="Latest announcements"
        hidden={!open}
        className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-card border border-soft-grey bg-white shadow-elevated"
      >
        <div className="flex items-center justify-between border-b border-soft-grey bg-ivory/70 px-4 py-3">
          <p className="inline-flex items-center gap-2 font-heading text-base font-semibold text-navy">
            <Megaphone className="h-4 w-4 text-gold" aria-hidden="true" />
            Announcements
          </p>
          {newCount > 0 && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 font-body text-[10px] font-bold uppercase tracking-wider text-white">
              {newCount} new
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <p className="px-4 py-8 text-center font-body text-sm text-charcoal/65">
            No announcements right now.
          </p>
        ) : (
          <ul className="max-h-[22rem] divide-y divide-soft-grey overflow-y-auto">
            {items.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/announcements/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 transition-colors hover:bg-ivory/70 focus-visible:bg-ivory/70 focus-visible:outline-none"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.is_new && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-1.5 py-[2px] font-body text-[9px] font-bold uppercase tracking-wider text-white">
                        New
                      </span>
                    )}
                    {item.is_pinned && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-navy px-1.5 py-[2px] font-body text-[9px] font-bold uppercase tracking-wider text-white">
                        <Pin className="h-2.5 w-2.5" aria-hidden="true" />
                        Pinned
                      </span>
                    )}
                    {item.badge_label && (
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-[2px] font-body text-[9px] font-bold uppercase tracking-wider",
                          BADGE_CLASSES[item.badge_color] ?? BADGE_CLASSES.gold
                        )}
                      >
                        {item.badge_label}
                      </span>
                    )}
                    <span className="ml-auto font-body text-[11px] text-charcoal/55">
                      {formatAnnouncementDate(item.published_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-body text-sm font-semibold leading-snug text-navy">
                    {item.title}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/announcements"
          onClick={() => setOpen(false)}
          className="flex items-center justify-center gap-1.5 border-t border-soft-grey bg-navy px-4 py-3 font-body text-xs font-semibold uppercase tracking-wider text-gold-light transition-colors hover:bg-navy-dark"
        >
          View all announcements
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
