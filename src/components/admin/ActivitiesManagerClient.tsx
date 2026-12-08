"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit3, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/ToastProvider";
import type { AcademicActivityRecord, ActivityStatus } from "@/types/cms";

const EMPTY_ACTIVITY: Partial<AcademicActivityRecord> = {
  title: "",
  category: "Seminar",
  description: "",
  cover_image_url: null,
  cover_image_alt: "",
  cover_imagekit_file_id: null,
  gallery_images: [],
  icon_name: "users",
  activity_date: "",
  location: "",
  is_featured: false,
  status: "published",
  display_order: 1,
};

export function ActivitiesManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<AcademicActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Partial<AcademicActivityRecord> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AcademicActivityRecord | null>(null);

  const loadActivities = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/activities");
      const json = await res.json();
      setItems(json.items ?? []);
    } catch {
      showToast("Failed to load activities.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/activities")
      .then((res) => res.json())
      .then((json) => {
        if (active) setItems(json.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load activities.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.location ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/activities", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save activity.");
      showToast(isNew ? "Activity created." : "Activity updated.");
      setEditing(null);
      await loadActivities();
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
      const res = await fetch(`/api/admin/activities?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete activity.");
      showToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadActivities();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Academic Activities
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Manage seminars, webinars, conferences, workshops, and capacity
            building programmes.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_ACTIVITY, display_order: items.length + 1 })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add Activity
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities by title, category, or location..."
            className="w-full rounded-button border border-soft-grey bg-white py-2 pl-9 pr-4 font-body text-sm text-navy"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-button border border-soft-grey bg-white px-3.5 py-2 font-body text-sm text-navy"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-card border border-soft-grey bg-white p-5 shadow-card"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-pill bg-ivory px-2.5 py-0.5 font-body text-[11px] font-semibold text-navy">
                  {item.category}
                </span>
                <span
                  className={`rounded-pill px-2 py-0.5 font-body text-[10px] font-semibold uppercase ${
                    item.status === "published"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h3 className="mt-3 font-heading text-lg font-semibold text-navy">
                {item.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 font-body text-xs leading-relaxed text-charcoal/75">
                {item.description}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-soft-grey pt-3">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3 className="font-heading text-xl font-semibold text-navy">
                {editing.id ? "Edit Activity" : "Add Academic Activity"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={editing.title ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                    Category *
                  </label>
                  <input
                    type="text"
                    value={editing.category ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    placeholder="Seminar, Webinar, Conference, Workshop"
                    className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-body text-xs font-semibold uppercase text-navy/80">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="inline-flex items-center gap-2 font-body text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.is_featured)}
                    onChange={(e) =>
                      setEditing({ ...editing, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-gold"
                  />
                  Featured
                </label>
                <input
                  type="number"
                  min={1}
                  value={editing.display_order ?? 1}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_order: Number(e.target.value) || 1,
                    })
                  }
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-1.5 text-xs"
                />
                <select
                  value={editing.status ?? "published"}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as ActivityStatus,
                    })
                  }
                  className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-1.5 text-xs font-semibold text-navy"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-soft-grey pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-button border border-soft-grey px-4 py-2 font-body text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-button bg-gold px-5 py-2 font-body text-xs font-semibold text-navy-dark shadow-gold"
              >
                {saving ? "Saving..." : "Save Activity"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Activity"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
