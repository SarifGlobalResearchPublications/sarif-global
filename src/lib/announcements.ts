/**
 * Shared helpers for announcements. Pure functions: safe on server and client.
 */
import type {
  AnnouncementBadgeColor,
  AnnouncementHomePosition,
  AnnouncementRecord,
  AnnouncementSettings,
} from "@/types/cms";

export const ANNOUNCEMENTS_PAGE_SIZE = 6;

/** Used when the settings row is missing or the database is unreachable. */
export const DEFAULT_ANNOUNCEMENT_SETTINGS: AnnouncementSettings = {
  show_on_home: true,
  home_count: 5,
  home_layout: "featured",
  home_position: "after_hero",
  eyebrow: "News & Updates",
  heading_plain: "Latest",
  heading_highlight: "Announcements",
  subtitle: "Events, calls for papers, deadlines and notices from SARIF.",
  page_heading_plain: "Announcements &",
  page_heading_highlight: "Notices",
  page_subtitle:
    "Events, webinars, calls for papers, deadlines, results and important notices from SARIF.",
};

/** Homepage slots, in page order, for the admin "Position" dropdown. */
export const HOME_POSITIONS: ReadonlyArray<{
  value: AnnouncementHomePosition;
  label: string;
}> = [
  { value: "after_hero", label: "After Hero (top of page)" },
  { value: "after_about", label: "After About SARIF" },
  { value: "after_services", label: "After Our Services" },
  { value: "after_activities", label: "After Academic Activities" },
  { value: "after_purpose", label: "After Our Purpose" },
  { value: "after_impact", label: "After Satisfied Scholars (Impact)" },
  { value: "after_reviews", label: "After Reviews & LinkedIn" },
  { value: "after_certificates", label: "After Certificates" },
  { value: "after_leadership", label: "After Our Leadership" },
  { value: "after_membership", label: "After Membership (bottom of page)" },
];

export function isHomePosition(value: unknown): value is AnnouncementHomePosition {
  return HOME_POSITIONS.some((p) => p.value === value);
}

/** Max lengths of the editable text fields (match the database checks). */
export const SETTINGS_TEXT_LIMITS = {
  eyebrow: 40,
  heading_plain: 60,
  heading_highlight: 60,
  subtitle: 240,
  page_heading_plain: 60,
  page_heading_highlight: 60,
  page_subtitle: 240,
} as const;

export const BADGE_COLORS: readonly AnnouncementBadgeColor[] = [
  "gold",
  "navy",
  "green",
  "red",
  "blue",
  "purple",
];

/** Full class strings (kept literal so Tailwind keeps them in the build). */
export const BADGE_CLASSES: Record<AnnouncementBadgeColor, string> = {
  gold: "border-gold/50 bg-gold/15 text-[#8a6a22]",
  navy: "border-navy/25 bg-navy/10 text-navy",
  green: "border-emerald-300 bg-emerald-50 text-emerald-800",
  red: "border-red-300 bg-red-50 text-red-700",
  blue: "border-sky-300 bg-sky-50 text-sky-800",
  purple: "border-violet-300 bg-violet-50 text-violet-800",
};

/** Solid swatch per colour, for the admin colour picker. */
export const BADGE_SWATCHES: Record<AnnouncementBadgeColor, string> = {
  gold: "bg-gold",
  navy: "bg-navy",
  green: "bg-emerald-500",
  red: "bg-red-500",
  blue: "bg-sky-500",
  purple: "bg-violet-500",
};

export const BADGE_PRESETS = [
  "Important",
  "Event",
  "Deadline",
  "Notice",
  "Workshop",
  "Result",
  "Admission",
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** True while the "NEW" tag should show: within new_badge_days of publishing. */
export function isAnnouncementNew(
  item: Pick<
    AnnouncementRecord,
    "show_new_badge" | "new_badge_days" | "published_at"
  >,
  now: number = Date.now()
): boolean {
  if (!item.show_new_badge) return false;
  const published = Date.parse(item.published_at);
  if (Number.isNaN(published) || published > now) return false;
  return now - published < item.new_badge_days * DAY_MS;
}

/** Date in the site's locale and timezone, e.g. "9 Dec 2026". */
export function formatAnnouncementDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

/** Day and short month for the date block on cards, e.g. { day: "09", month: "Dec" }. */
export function announcementDateParts(iso: string): { day: string; month: string; year: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "", month: "", year: "" };
  const part = (opts: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString("en-IN", { ...opts, timeZone: "Asia/Kolkata" });
  return {
    day: part({ day: "2-digit" }),
    month: part({ month: "short" }),
    year: part({ year: "numeric" }),
  };
}

/**
 * Cleans a public search term so it is safe inside a PostgREST `or()` filter:
 * keeps letters, digits, spaces, hyphens and apostrophes only.
 */
export function sanitizeSearchTerm(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

/** Text to show on cards: the summary, else the start of the body. */
export function announcementExcerpt(
  item: Pick<AnnouncementRecord, "summary" | "body">,
  max = 180
): string {
  const text = (item.summary || item.body || "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Links starting with http(s) open in a new tab. */
export function isExternalLink(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** Lowercase, hyphenated slug base from a title (max 60 chars). */
export function slugifyTitle(title: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return base || "announcement";
}
