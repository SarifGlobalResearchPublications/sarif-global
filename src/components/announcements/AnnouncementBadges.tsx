import { Pin } from "lucide-react";
import { BADGE_CLASSES } from "@/lib/announcements";
import type { LiveAnnouncement } from "@/types/cms";

type BadgeSource = Pick<
  LiveAnnouncement,
  "is_new" | "is_pinned" | "badge_label" | "badge_color"
>;

/** NEW, Pinned and the custom badge, in that order. */
export function AnnouncementBadges({
  item,
  size = "md",
  showPinned = true,
}: {
  item: BadgeSource;
  size?: "sm" | "md";
  showPinned?: boolean;
}) {
  const pad =
    size === "sm"
      ? "px-2 py-[3px] text-[9.5px]"
      : "px-2.5 py-1 text-[10.5px]";
  const base = `inline-flex items-center gap-1 rounded-full border font-body font-bold uppercase leading-none tracking-wider ${pad}`;

  if (!item.is_new && !(showPinned && item.is_pinned) && !item.badge_label) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {item.is_new && (
        <span className={`${base} border-red-600 bg-red-600 text-white`}>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-white"
          />
          New
        </span>
      )}
      {showPinned && item.is_pinned && (
        <span className={`${base} border-navy bg-navy text-white`}>
          <Pin className="h-2.5 w-2.5" aria-hidden="true" />
          Pinned
        </span>
      )}
      {item.badge_label && (
        <span className={`${base} ${BADGE_CLASSES[item.badge_color] ?? BADGE_CLASSES.gold}`}>
          {item.badge_label}
        </span>
      )}
    </div>
  );
}
