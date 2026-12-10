"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  CalendarClock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  LayoutPanelLeft,
  Loader2,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { AnnouncementBadges } from "@/components/announcements/AnnouncementBadges";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { ImageKitUploader } from "@/components/admin/ImageKitUploader";
import { useToast } from "@/components/admin/ToastProvider";
import {
  BADGE_COLORS,
  BADGE_PRESETS,
  BADGE_SWATCHES,
  DEFAULT_ANNOUNCEMENT_SETTINGS,
  HOME_POSITIONS,
  SETTINGS_TEXT_LIMITS,
  formatAnnouncementDate,
  isAnnouncementNew,
} from "@/lib/announcements";
import type {
  AnnouncementBadgeColor,
  AnnouncementHomePosition,
  AnnouncementRecord,
  AnnouncementSettings,
} from "@/types/cms";

type Status = "live" | "scheduled" | "draft" | "expired";
type Filter = "all" | Status;
type Row = AnnouncementRecord & { status: Status; isNew: boolean };

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "live", label: "Live" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Draft" },
  { value: "expired", label: "Expired" },
];

const STATUS_STYLES: Record<Status, string> = {
  live: "bg-emerald-100 text-emerald-800",
  scheduled: "bg-sky-100 text-sky-800",
  draft: "bg-charcoal/10 text-charcoal/75",
  expired: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<Status, string> = {
  live: "Live",
  scheduled: "Scheduled",
  draft: "Draft",
  expired: "Expired",
};

const INPUT_CLASS =
  "w-full rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none";
const LABEL_CLASS =
  "mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80";
const HINT_CLASS = "mt-1 font-body text-[11px] text-charcoal/60";

const DAY_MS = 24 * 60 * 60 * 1000;

interface FormState {
  id?: string;
  slug?: string;
  title: string;
  summary: string;
  body: string;
  image_url: string | null;
  image_alt: string;
  imagekit_file_id: string | null;
  badge_label: string;
  badge_color: AnnouncementBadgeColor;
  show_new_badge: boolean;
  new_badge_days: number;
  link_url: string;
  link_label: string;
  is_pinned: boolean;
  is_published: boolean;
  /** datetime-local values, in the admin's own timezone */
  published_local: string;
  expires_local: string;
}

function statusOf(item: AnnouncementRecord, now: number): Status {
  if (!item.is_published) return "draft";
  if (Date.parse(item.published_at) > now) return "scheduled";
  if (item.expires_at && Date.parse(item.expires_at) <= now) return "expired";
  return "live";
}

function withStatus(items: AnnouncementRecord[], now: number): Row[] {
  return items.map((item) => ({
    ...item,
    status: statusOf(item, now),
    isNew: isAnnouncementNew(item, now),
  }));
}

/** ISO string -> value for <input type="datetime-local"> (local time). */
function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** datetime-local value -> ISO string (or null when empty/invalid). */
function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** When the "NEW" tag stops showing, for the form hint (no Date.now()). */
function newBadgeEndLabel(form: FormState): string {
  if (!form.show_new_badge) return "";
  const start = fromLocalInput(form.published_local);
  if (!start) return "";
  const end = Date.parse(start) + form.new_badge_days * DAY_MS;
  return formatAnnouncementDate(new Date(end).toISOString());
}

function toForm(item: AnnouncementRecord): FormState {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    summary: item.summary ?? "",
    body: item.body ?? "",
    image_url: item.image_url,
    image_alt: item.image_alt ?? "",
    imagekit_file_id: item.imagekit_file_id,
    badge_label: item.badge_label ?? "",
    badge_color: item.badge_color,
    show_new_badge: item.show_new_badge,
    new_badge_days: item.new_badge_days,
    link_url: item.link_url ?? "",
    link_label: item.link_label ?? "",
    is_pinned: item.is_pinned,
    is_published: item.is_published,
    published_local: toLocalInput(item.published_at),
    expires_local: toLocalInput(item.expires_at),
  };
}

function emptyForm(): FormState {
  return {
    title: "",
    summary: "",
    body: "",
    image_url: null,
    image_alt: "",
    imagekit_file_id: null,
    badge_label: "",
    badge_color: "gold",
    show_new_badge: true,
    new_badge_days: 7,
    link_url: "",
    link_label: "",
    is_pinned: false,
    is_published: true,
    published_local: toLocalInput(new Date().toISOString()),
    expires_local: "",
  };
}

export function AnnouncementsManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<FormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [settings, setSettings] = useState<AnnouncementSettings>(
    DEFAULT_ANNOUNCEMENT_SETTINGS
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [textForm, setTextForm] = useState<AnnouncementSettings | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/announcements");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setItems(withStatus(json.items ?? [], Date.now()));
    } catch {
      showToast("Failed to load announcements.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/announcements").then((r) => r.json()),
      fetch("/api/admin/announcement-settings").then((r) => r.json()),
    ])
      .then(([list, conf]) => {
        if (!active) return;
        setItems(withStatus(list.items ?? [], Date.now()));
        if (typeof conf?.show_on_home === "boolean") {
          setSettings({
            ...DEFAULT_ANNOUNCEMENT_SETTINGS,
            ...conf,
            home_count: Number(conf.home_count) || 5,
          });
        }
      })
      .catch(() => {
        if (active) showToast("Failed to load announcements.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = {
      all: items.length,
      live: 0,
      scheduled: 0,
      draft: 0,
      expired: 0,
    };
    items.forEach((i) => {
      c[i.status] += 1;
    });
    return c;
  }, [items]);

  // Homepage count choices follow how many announcements are live (max 12).
  // The saved value stays selectable even if fewer are live right now.
  const homeCountOptions = useMemo(() => {
    const max = Math.min(12, counts.live);
    const options = Array.from({ length: max }, (_, i) => i + 1);
    if (max > 0 && settings.home_count > max) options.push(settings.home_count);
    return options;
  }, [counts.live, settings.home_count]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (filter === "all" || i.status === filter) &&
        (!q ||
          i.title.toLowerCase().includes(q) ||
          (i.badge_label ?? "").toLowerCase().includes(q))
    );
  }, [items, filter, query]);

  const saveSettings = async (
    next: AnnouncementSettings,
    successMessage?: string
  ): Promise<boolean> => {
    const previous = settings;
    setSettings(next);
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/announcement-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save setting.");
      showToast(
        successMessage ??
          (next.show_on_home
            ? `Homepage shows the latest ${next.home_count} announcements.`
            : "Announcements hidden from the homepage.")
      );
      return true;
    } catch (err) {
      setSettings(previous);
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
      return false;
    } finally {
      setSavingSettings(false);
    }
  };

  const saveText = async () => {
    if (!textForm) return;
    const trimmed = Object.fromEntries(
      Object.entries(textForm).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
    ) as unknown as AnnouncementSettings;
    if (!trimmed.eyebrow) {
      showToast("The small label above the heading is required.", "error");
      return;
    }
    if (!trimmed.heading_plain && !trimmed.heading_highlight) {
      showToast("The homepage heading cannot be empty.", "error");
      return;
    }
    if (!trimmed.page_heading_plain && !trimmed.page_heading_highlight) {
      showToast("The Announcements page heading cannot be empty.", "error");
      return;
    }
    // Keep the current switch / count, only the text changes here.
    const ok = await saveSettings(
      {
        ...trimmed,
        show_on_home: settings.show_on_home,
        home_count: settings.home_count,
      },
      "Section text updated."
    );
    if (ok) setTextForm(null);
  };

  const quickToggle = async (
    item: Row,
    change: { is_published?: boolean; is_pinned?: boolean }
  ) => {
    setBusyId(item.id);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, ...change }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Update failed.");
      showToast(
        "is_published" in change
          ? change.is_published
            ? "Announcement published."
            : "Announcement moved to drafts."
          : change.is_pinned
          ? "Pinned to the top."
          : "Unpinned."
      );
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleSave = async () => {
    if (!editing) return;
    if (editing.title.trim().length < 3) {
      showToast("Please enter a title (at least 3 characters).", "error");
      return;
    }
    if (!editing.summary.trim() && !editing.body.trim()) {
      showToast("Please add a short summary or the full details.", "error");
      return;
    }
    const publishedAt = fromLocalInput(editing.published_local);
    const expiresAt = fromLocalInput(editing.expires_local);
    if (expiresAt && publishedAt && expiresAt <= publishedAt) {
      showToast("Expiry date must be after the publish date.", "error");
      return;
    }

    setSaving(true);
    try {
      const isNew = !editing.id;
      const payload = {
        id: editing.id,
        title: editing.title,
        summary: editing.summary,
        body: editing.body,
        image_url: editing.image_url,
        image_alt: editing.image_alt || editing.title,
        imagekit_file_id: editing.imagekit_file_id,
        badge_label: editing.badge_label,
        badge_color: editing.badge_color,
        show_new_badge: editing.show_new_badge,
        new_badge_days: editing.new_badge_days,
        link_url: editing.link_url,
        link_label: editing.link_label,
        is_pinned: editing.is_pinned,
        is_published: editing.is_published,
        published_at: publishedAt,
        expires_at: expiresAt,
      };
      const res = await fetch("/api/admin/announcements", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save announcement.");
      showToast(isNew ? "Announcement added." : "Announcement updated.");
      setEditing(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/announcements?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete announcement.");
      showToast(`Removed "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  /** Row actions, shared by the desktop table and the mobile cards. */
  const renderActions = (item: Row, where: "table" | "card") => (
    <div
      className={
        where === "table"
          ? "flex items-center justify-end gap-1.5"
          : "flex flex-wrap items-center gap-2"
      }
    >
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            quickToggle(item, { is_pinned: !item.is_pinned })
                          }
                          title={item.is_pinned ? "Unpin" : "Pin to top"}
                          aria-label={item.is_pinned ? `Unpin ${item.title}` : `Pin ${item.title}`}
                          className={`rounded-button border p-1.5 disabled:opacity-50 ${
                            item.is_pinned
                              ? "border-navy bg-navy text-white hover:bg-navy-dark"
                              : "border-navy/20 text-navy hover:border-gold"
                          }`}
                        >
                          {item.is_pinned ? (
                            <PinOff className="h-4 w-4" />
                          ) : (
                            <Pin className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            quickToggle(item, { is_published: !item.is_published })
                          }
                          title={item.is_published ? "Move to drafts" : "Publish"}
                          aria-label={
                            item.is_published
                              ? `Unpublish ${item.title}`
                              : `Publish ${item.title}`
                          }
                          className="rounded-button border border-navy/20 p-1.5 text-navy hover:border-gold disabled:opacity-50"
                        >
                          {item.is_published ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                        {item.status === "live" && (
                          <a
                            href={`/announcements/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View on website"
                            aria-label={`View ${item.title} on the website`}
                            className="rounded-button border border-navy/20 p-1.5 text-navy hover:border-gold"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditing(toForm(item))}
                          className="inline-flex items-center gap-1.5 rounded-button border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
    </div>
  );

  const update = (patch: Partial<FormState>) =>
    setEditing((cur) => (cur ? { ...cur, ...patch } : cur));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Announcements
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Post events, deadlines and notices. The latest ones appear on the
            homepage; all live ones are on the Announcements page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyForm())}
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Announcement
        </button>
      </div>

      {/* Homepage settings */}
      <div className="flex flex-col gap-4 rounded-card border border-soft-grey bg-white p-4 shadow-card sm:p-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={settings.show_on_home}
            aria-label="Show announcements on the homepage"
            disabled={savingSettings}
            onClick={() =>
              saveSettings({ ...settings, show_on_home: !settings.show_on_home })
            }
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              settings.show_on_home ? "bg-gold" : "bg-charcoal/25"
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute top-1 block h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200"
              style={{
                left: settings.show_on_home ? "calc(100% - 1.5rem)" : "0.25rem",
              }}
            />
          </button>
          <div>
            <p className="font-body text-sm font-semibold text-navy">
              Show on homepage
            </p>
            <p className="font-body text-xs text-charcoal/65">
              {settings.show_on_home
                ? "The Latest Announcements section is visible."
                : "Hidden from the homepage. The Announcements page still works."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-soft-grey pt-4 sm:grid-cols-2 xl:flex xl:flex-wrap xl:items-center xl:justify-end xl:border-t-0 xl:pt-0">
        <div
          role="radiogroup"
          aria-label="Homepage layout"
          className="flex w-full rounded-button border border-soft-grey bg-ivory/60 p-1 xl:inline-flex xl:w-auto"
        >
          {(
            [
              {
                value: "featured",
                label: "Featured",
                hint: "Pinned (or else the newest) shows big, the rest in a list",
                Icon: LayoutPanelLeft,
              },
              {
                value: "grid",
                label: "Grid",
                hint: "All cards the same size",
                Icon: LayoutGrid,
              },
            ] as const
          ).map(({ value, label, hint, Icon }) => {
            const active = settings.home_layout === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                title={hint}
                disabled={savingSettings || !settings.show_on_home}
                onClick={() =>
                  !active &&
                  saveSettings(
                    { ...settings, home_layout: value },
                    value === "grid"
                      ? "Homepage now shows announcements as an equal grid."
                      : "Homepage now shows the first announcement big."
                  )
                }
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] px-3 py-1.5 font-body text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "bg-navy text-gold-light shadow-sm"
                    : "text-navy hover:bg-white"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
        <label className="flex flex-col gap-1.5 font-body text-sm text-navy xl:flex-row xl:items-center xl:gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-navy/70 xl:text-sm xl:normal-case xl:tracking-normal xl:text-navy">
            Show latest
          </span>
          <select
            value={settings.home_count}
            disabled={savingSettings || !settings.show_on_home || homeCountOptions.length === 0}
            onChange={(e) =>
              saveSettings({ ...settings, home_count: Number(e.target.value) })
            }
            className="w-full rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none disabled:opacity-60 xl:w-auto xl:py-2"
          >
            {homeCountOptions.length === 0 ? (
              <option value={settings.home_count}>No live announcements</option>
            ) : (
              homeCountOptions.map((n) => (
                <option key={n} value={n}>
                  {n === counts.live
                    ? `All ${n} live`
                    : `${n} of ${counts.live} live`}
                </option>
              ))
            )}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 font-body text-sm text-navy xl:flex-row xl:items-center xl:gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-navy/70 xl:text-sm xl:normal-case xl:tracking-normal xl:text-navy">
            Position on homepage
          </span>
          <select
            value={settings.home_position}
            disabled={savingSettings || !settings.show_on_home}
            onChange={(e) => {
              const value = e.target.value as AnnouncementHomePosition;
              const label =
                HOME_POSITIONS.find((p) => p.value === value)?.label ?? value;
              saveSettings(
                { ...settings, home_position: value },
                `Section moved: ${label}.`
              );
            }}
            className="w-full min-w-0 rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none disabled:opacity-60 xl:w-auto xl:max-w-[16rem] xl:py-2"
          >
            {HOME_POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setTextForm(settings)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-button border border-navy/20 px-4 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold hover:bg-gold hover:text-navy-dark xl:w-auto xl:py-2"
        >
          <Type className="h-4 w-4" /> Edit section text
        </button>
        </div>
      </div>

      {settings.show_on_home && settings.home_layout === "featured" && (
        <p className="-mt-3 rounded-lg border border-gold/30 bg-gold/10 px-4 py-2.5 font-body text-xs leading-relaxed text-navy">
          <strong>Featured layout:</strong>{" "}
          {items.some((i) => i.is_pinned && i.status === "live")
            ? "the pinned announcement shows big on the homepage."
            : "nothing is pinned, so the newest announcement shows big."}{" "}
          Click{" "}
          <span className="mx-0.5 inline-flex h-5 w-5 items-center justify-center rounded border border-navy/25 bg-white align-middle text-navy">
            <Pin className="h-3 w-3" aria-hidden="true" />
          </span>{" "}
          on an announcement to show that one big instead.
        </p>
      )}

      {/* Filters + search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 font-body text-xs font-semibold transition-colors ${
                filter === f.value
                  ? "bg-navy text-gold-light"
                  : "border border-soft-grey bg-white text-navy hover:border-gold"
              }`}
            >
              {f.label}
              <span
                className={`rounded-full px-1.5 py-px text-[10px] ${
                  filter === f.value ? "bg-white/15" : "bg-navy/10"
                }`}
              >
                {counts[f.value]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or badge"
            aria-label="Search announcements"
            className={`${INPUT_CLASS} pl-9`}
          />
        </div>
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-gold/50 bg-white px-6 py-14 text-center shadow-card">
          <Megaphone className="mx-auto h-9 w-9 text-gold/60" />
          <p className="mt-3 font-heading text-lg font-semibold text-navy">
            No announcements yet
          </p>
          <p className="mt-1 font-body text-sm text-charcoal/70">
            Click &ldquo;Add Announcement&rdquo; to post the first one.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-card border border-soft-grey bg-white px-6 py-10 text-center font-body text-sm text-charcoal/70 shadow-card">
          No announcements match this filter.
        </div>
      ) : (
        <>
        {/* Mobile / tablet: cards */}
        <ul className="space-y-3 lg:hidden" role="list">
          {visible.map((item) => (
            <li
              key={item.id}
              className="rounded-card border border-soft-grey bg-white p-3.5 shadow-card"
            >
              <div className="flex gap-3">
                <div className="relative aspect-[16/9] w-24 shrink-0 overflow-hidden rounded-md bg-navy sm:w-32">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt=""
                      fill
                      sizes="128px"
                      className="object-cover"
                      unoptimized={item.image_url.startsWith("http")}
                    />
                  ) : (
                    <Megaphone
                      className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-gold"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-body text-sm font-semibold leading-snug text-navy">
                    {item.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-[11px] text-charcoal/70">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_STYLES[item.status]}`}
                    >
                      {STATUS_LABELS[item.status]}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3 w-3 text-gold" aria-hidden="true" />
                      {formatAnnouncementDate(item.published_at)}
                    </span>
                    {item.expires_at && (
                      <span>· until {formatAnnouncementDate(item.expires_at)}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-2.5">
                <AnnouncementBadges
                  item={{
                    is_new: item.isNew && item.status === "live",
                    is_pinned: item.is_pinned,
                    badge_label: item.badge_label,
                    badge_color: item.badge_color,
                  }}
                  size="sm"
                />
              </div>

              <div className="mt-3 border-t border-soft-grey pt-3">
                {renderActions(item, "card")}
              </div>
            </li>
          ))}
        </ul>

        {/* Desktop: table */}
        <div className="hidden overflow-x-auto rounded-card border border-soft-grey bg-white shadow-card lg:block">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Announcement</th>
                <th className="px-4 py-3">Badges</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Publish date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-grey font-body text-sm">
              {visible.map((item) => {
                return (
                  <tr key={item.id} className="align-middle hover:bg-ivory/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-navy">
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt=""
                              fill
                              sizes="64px"
                              className="object-cover"
                              unoptimized={item.image_url.startsWith("http")}
                            />
                          ) : (
                            <Megaphone
                              className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-gold"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 max-w-md font-semibold text-navy">
                            {item.title}
                          </p>
                          {item.link_url && (
                            <p className="mt-0.5 truncate text-[11px] text-charcoal/55">
                              Button: {item.link_label || "Learn more"} →{" "}
                              {item.link_url}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <AnnouncementBadges
                        item={{
                          is_new: item.isNew && item.status === "live",
                          is_pinned: item.is_pinned,
                          badge_label: item.badge_label,
                          badge_color: item.badge_color,
                        }}
                        size="sm"
                      />
                      {!item.badge_label && !item.is_pinned && !item.isNew && (
                        <span className="text-xs text-charcoal/45">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLES[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-charcoal/75">
                      <div className="flex items-center gap-1.5">
                        <CalendarClock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        {formatAnnouncementDate(item.published_at)}
                      </div>
                      {item.expires_at && (
                        <div className="mt-0.5 text-[11px] text-charcoal/55">
                          Until {formatAnnouncementDate(item.expires_at)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {renderActions(item, "table")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Add / Edit modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="announcement-form-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={() => !saving && setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-4 shadow-elevated sm:p-6">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3
                id="announcement-form-title"
                className="font-heading text-xl font-semibold text-navy"
              >
                {editing.id ? "Edit Announcement" : "Add Announcement"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <ImageKitUploader
                folder="general"
                aspect="16:9"
                label="Photo (optional, shown at 16:9)"
                altText={editing.title || "Announcement"}
                value={editing.image_url}
                onUploaded={(r) =>
                  update({ image_url: r.url, imagekit_file_id: r.fileId })
                }
                onRemove={() => update({ image_url: null, imagekit_file_id: null })}
              />

              <div>
                <label htmlFor="ann-title" className={LABEL_CLASS}>
                  Title
                </label>
                <input
                  id="ann-title"
                  type="text"
                  maxLength={180}
                  value={editing.title}
                  onChange={(e) => update({ title: e.target.value })}
                  placeholder="e.g. International Webinar on Research Methodology"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="ann-summary" className={LABEL_CLASS}>
                  Short summary (shown on cards)
                </label>
                <textarea
                  id="ann-summary"
                  rows={2}
                  maxLength={320}
                  value={editing.summary}
                  onChange={(e) => update({ summary: e.target.value })}
                  className={INPUT_CLASS}
                />
                <p className={HINT_CLASS}>{editing.summary.length}/320</p>
              </div>

              <div>
                <label htmlFor="ann-body" className={LABEL_CLASS}>
                  Full details (optional)
                </label>
                <textarea
                  id="ann-body"
                  rows={6}
                  maxLength={8000}
                  value={editing.body}
                  onChange={(e) => update({ body: e.target.value })}
                  placeholder="Leave an empty line between paragraphs."
                  className={INPUT_CLASS}
                />
              </div>

              {/* Badge */}
              <fieldset className="rounded-lg border border-soft-grey p-4">
                <legend className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                  Badge
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ann-badge" className={LABEL_CLASS}>
                      Badge text (optional)
                    </label>
                    <input
                      id="ann-badge"
                      type="text"
                      maxLength={30}
                      value={editing.badge_label}
                      onChange={(e) => update({ badge_label: e.target.value })}
                      placeholder="e.g. Important"
                      className={INPUT_CLASS}
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {BADGE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => update({ badge_label: preset })}
                          className={`rounded-full border px-2.5 py-0.5 font-body text-[11px] font-semibold transition-colors ${
                            editing.badge_label === preset
                              ? "border-navy bg-navy text-white"
                              : "border-soft-grey text-navy hover:border-gold"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className={LABEL_CLASS}>Badge colour</span>
                    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Badge colour">
                      {BADGE_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          role="radio"
                          aria-checked={editing.badge_color === color}
                          aria-label={color}
                          onClick={() => update({ badge_color: color })}
                          className={`h-8 w-8 rounded-full ${BADGE_SWATCHES[color]} ring-offset-2 transition ${
                            editing.badge_color === color
                              ? "ring-2 ring-navy"
                              : "hover:ring-2 hover:ring-gold/60"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-3 font-body text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                      Preview
                    </p>
                    <div className="mt-1.5 min-h-6">
                      <AnnouncementBadges
                        item={{
                          is_new: editing.show_new_badge,
                          is_pinned: editing.is_pinned,
                          badge_label: editing.badge_label.trim() || null,
                          badge_color: editing.badge_color,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 border-t border-soft-grey pt-4 sm:flex-row sm:items-center">
                  <label className="flex items-center gap-2.5 font-body text-sm text-navy">
                    <input
                      type="checkbox"
                      checked={editing.show_new_badge}
                      onChange={(e) => update({ show_new_badge: e.target.checked })}
                      className="h-4 w-4 accent-[#c6a052]"
                    />
                    Show &ldquo;NEW&rdquo; tag for
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={365}
                      aria-label="Number of days the NEW tag shows"
                      disabled={!editing.show_new_badge}
                      value={editing.new_badge_days}
                      onChange={(e) =>
                        update({
                          new_badge_days: Math.min(
                            365,
                            Math.max(1, Math.trunc(Number(e.target.value)) || 1)
                          ),
                        })
                      }
                      className="w-20 rounded-button border border-soft-grey bg-white px-3 py-2 font-body text-sm text-navy focus:border-gold focus:outline-none disabled:opacity-50"
                    />
                    <span className="font-body text-sm text-navy">days</span>
                  </div>
                </div>
                {newBadgeEndLabel(editing) && (
                  <p className={HINT_CLASS}>
                    The NEW tag shows until {newBadgeEndLabel(editing)}.
                  </p>
                )}
              </fieldset>

              {/* Publishing */}
              <fieldset className="rounded-lg border border-soft-grey p-4">
                <legend className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                  Publishing
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ann-published" className={LABEL_CLASS}>
                      Publish date &amp; time
                    </label>
                    <input
                      id="ann-published"
                      type="datetime-local"
                      value={editing.published_local}
                      onChange={(e) => update({ published_local: e.target.value })}
                      className={INPUT_CLASS}
                    />
                    <p className={HINT_CLASS}>
                      A future date schedules it; it goes live automatically.
                    </p>
                  </div>
                  <div>
                    <label htmlFor="ann-expires" className={LABEL_CLASS}>
                      Hide after (optional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="ann-expires"
                        type="datetime-local"
                        value={editing.expires_local}
                        onChange={(e) => update({ expires_local: e.target.value })}
                        className={INPUT_CLASS}
                      />
                      {editing.expires_local && (
                        <button
                          type="button"
                          onClick={() => update({ expires_local: "" })}
                          aria-label="Clear expiry date"
                          className="rounded-button border border-soft-grey px-2.5 text-charcoal/60 hover:text-navy"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className={HINT_CLASS}>
                      Leave empty to keep it on the website.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:gap-6">
                  <label className="flex items-center gap-2.5 font-body text-sm text-navy">
                    <input
                      type="checkbox"
                      checked={editing.is_published}
                      onChange={(e) => update({ is_published: e.target.checked })}
                      className="h-4 w-4 accent-[#c6a052]"
                    />
                    Published (untick to save as draft)
                  </label>
                  <label className="flex items-center gap-2.5 font-body text-sm text-navy">
                    <input
                      type="checkbox"
                      checked={editing.is_pinned}
                      onChange={(e) => update({ is_pinned: e.target.checked })}
                      className="h-4 w-4 accent-[#c6a052]"
                    />
                    Pin to top
                  </label>
                </div>
              </fieldset>

              {/* Button link */}
              <fieldset className="rounded-lg border border-soft-grey p-4">
                <legend className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                  Button (optional)
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[2fr_1fr]">
                  <div>
                    <label htmlFor="ann-link" className={LABEL_CLASS}>
                      Link
                    </label>
                    <input
                      id="ann-link"
                      type="text"
                      maxLength={500}
                      value={editing.link_url}
                      onChange={(e) => update({ link_url: e.target.value })}
                      placeholder="/membership or https://forms.gle/..."
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="ann-link-label" className={LABEL_CLASS}>
                      Button text
                    </label>
                    <input
                      id="ann-link-label"
                      type="text"
                      maxLength={40}
                      value={editing.link_label}
                      onChange={(e) => update({ link_label: e.target.value })}
                      placeholder="Register Now"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </fieldset>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                disabled={saving}
                className="rounded-button border border-soft-grey px-5 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-button bg-gold px-6 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? "Saving..." : "Save Announcement"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section text modal */}
      {textForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="announcement-text-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={() => !savingSettings && setTextForm(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-4 shadow-elevated sm:p-6">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3
                id="announcement-text-title"
                className="font-heading text-xl font-semibold text-navy"
              >
                Edit Section Text
              </h3>
              <button
                type="button"
                onClick={() => setTextForm(null)}
                aria-label="Close"
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div>
                <label htmlFor="txt-eyebrow" className={LABEL_CLASS}>
                  Small label above the heading
                </label>
                <input
                  id="txt-eyebrow"
                  type="text"
                  maxLength={SETTINGS_TEXT_LIMITS.eyebrow}
                  value={textForm.eyebrow}
                  onChange={(e) =>
                    setTextForm({ ...textForm, eyebrow: e.target.value })
                  }
                  placeholder="News & Updates"
                  className={INPUT_CLASS}
                />
                <p className={HINT_CLASS}>
                  Shown on the homepage section and the Announcements page.
                </p>
              </div>

              <fieldset className="rounded-lg border border-soft-grey p-4">
                <legend className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                  Homepage section
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="txt-h-plain" className={LABEL_CLASS}>
                      Heading (dark part)
                    </label>
                    <input
                      id="txt-h-plain"
                      type="text"
                      maxLength={SETTINGS_TEXT_LIMITS.heading_plain}
                      value={textForm.heading_plain}
                      onChange={(e) =>
                        setTextForm({ ...textForm, heading_plain: e.target.value })
                      }
                      placeholder="Latest"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="txt-h-gold" className={LABEL_CLASS}>
                      Heading (gold part)
                    </label>
                    <input
                      id="txt-h-gold"
                      type="text"
                      maxLength={SETTINGS_TEXT_LIMITS.heading_highlight}
                      value={textForm.heading_highlight}
                      onChange={(e) =>
                        setTextForm({
                          ...textForm,
                          heading_highlight: e.target.value,
                        })
                      }
                      placeholder="Announcements"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="txt-sub" className={LABEL_CLASS}>
                    Subtitle (optional)
                  </label>
                  <textarea
                    id="txt-sub"
                    rows={2}
                    maxLength={SETTINGS_TEXT_LIMITS.subtitle}
                    value={textForm.subtitle}
                    onChange={(e) =>
                      setTextForm({ ...textForm, subtitle: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <p className="mt-3 font-body text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                  Preview
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold leading-tight text-navy">
                  {textForm.heading_plain}
                  {textForm.heading_plain && textForm.heading_highlight ? " " : null}
                  <span className="text-gold">{textForm.heading_highlight}</span>
                </p>
              </fieldset>

              <fieldset className="rounded-lg border border-soft-grey p-4">
                <legend className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                  Announcements page (View all)
                </legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="txt-p-plain" className={LABEL_CLASS}>
                      Heading (white part)
                    </label>
                    <input
                      id="txt-p-plain"
                      type="text"
                      maxLength={SETTINGS_TEXT_LIMITS.page_heading_plain}
                      value={textForm.page_heading_plain}
                      onChange={(e) =>
                        setTextForm({
                          ...textForm,
                          page_heading_plain: e.target.value,
                        })
                      }
                      placeholder="Announcements &"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="txt-p-gold" className={LABEL_CLASS}>
                      Heading (gold part)
                    </label>
                    <input
                      id="txt-p-gold"
                      type="text"
                      maxLength={SETTINGS_TEXT_LIMITS.page_heading_highlight}
                      value={textForm.page_heading_highlight}
                      onChange={(e) =>
                        setTextForm({
                          ...textForm,
                          page_heading_highlight: e.target.value,
                        })
                      }
                      placeholder="Notices"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="txt-p-sub" className={LABEL_CLASS}>
                    Subtitle (optional)
                  </label>
                  <textarea
                    id="txt-p-sub"
                    rows={2}
                    maxLength={SETTINGS_TEXT_LIMITS.page_subtitle}
                    value={textForm.page_subtitle}
                    onChange={(e) =>
                      setTextForm({ ...textForm, page_subtitle: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </fieldset>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() =>
                  setTextForm({
                    ...textForm,
                    eyebrow: DEFAULT_ANNOUNCEMENT_SETTINGS.eyebrow,
                    heading_plain: DEFAULT_ANNOUNCEMENT_SETTINGS.heading_plain,
                    heading_highlight: DEFAULT_ANNOUNCEMENT_SETTINGS.heading_highlight,
                    subtitle: DEFAULT_ANNOUNCEMENT_SETTINGS.subtitle,
                    page_heading_plain: DEFAULT_ANNOUNCEMENT_SETTINGS.page_heading_plain,
                    page_heading_highlight:
                      DEFAULT_ANNOUNCEMENT_SETTINGS.page_heading_highlight,
                    page_subtitle: DEFAULT_ANNOUNCEMENT_SETTINGS.page_subtitle,
                  })
                }
                disabled={savingSettings}
                className="rounded-button px-3 py-2.5 font-body text-xs font-semibold text-charcoal/70 hover:text-navy disabled:opacity-60"
              >
                Reset to default text
              </button>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setTextForm(null)}
                  disabled={savingSettings}
                  className="rounded-button border border-soft-grey px-5 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveText}
                  disabled={savingSettings}
                  className="inline-flex items-center justify-center gap-2 rounded-button bg-gold px-6 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingSettings && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {savingSettings ? "Saving..." : "Save Text"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={`Permanently delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
