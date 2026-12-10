import Image from "next/image";
import { Megaphone } from "lucide-react";
import type { LiveAnnouncement } from "@/types/cms";

/**
 * The announcement photo, or a branded navy placeholder when there is none.
 * Fills its (relatively positioned) parent.
 */
export function AnnouncementImage({
  item,
  sizes,
  iconClassName = "h-10 w-10",
}: {
  item: Pick<LiveAnnouncement, "image_url" | "image_alt" | "title">;
  sizes: string;
  iconClassName?: string;
}) {
  if (item.image_url) {
    return (
      <Image
        src={item.image_url}
        alt={item.image_alt || item.title}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-navy-dark via-navy to-navy-dark"
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-gold/25" />
      <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full border border-gold/15" />
      <span className="relative inline-flex items-center justify-center rounded-full border border-gold/40 bg-white/5 p-4 text-gold">
        <Megaphone className={iconClassName} />
      </span>
    </div>
  );
}
