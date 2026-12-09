"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/ToastProvider";
import { parseLinkedInPost } from "@/lib/linkedin";
import type { LinkedInPostRecord } from "@/types/cms";

const INPUT_CLASS =
  "w-full rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none";
const LABEL_CLASS =
  "mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80";

const CATEGORY_SUGGESTIONS = [
  "Research Update",
  "Mentorship",
  "Announcement",
  "Workshop",
  "Collaboration",
  "Publication",
  "Community",
];

interface FormState {
  id?: string;
  title: string;
  category: string;
  source: string;
  display_order: number;
  is_active: boolean;
}

const EMPTY_FORM: FormState = {
  title: "",
  category: "Community",
  source: "",
  display_order: 1,
  is_active: true,
};

export function LinkedInManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<LinkedInPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [sectionVisible, setSectionVisible] = useState(true);
  const [togglingSection, setTogglingSection] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LinkedInPostRecord | null>(
    null
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/linkedin-posts");
      const json = await res.json();
      setItems(json.items ?? []);
    } catch {
      showToast("Failed to load LinkedIn posts.", "error");
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/linkedin-posts").then((res) => res.json()),
      fetch("/api/admin/linkedin-settings").then((res) => res.json()),
    ])
      .then(([postsJson, settingsJson]) => {
        if (!active) return;
        setItems(postsJson.items ?? []);
        if (typeof settingsJson.is_visible === "boolean") {
          setSectionVisible(settingsJson.is_visible);
        }
      })
      .catch(() => {
        if (active) showToast("Failed to load LinkedIn posts.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const detected = useMemo(
    () => (editing ? parseLinkedInPost(editing.source) : null),
    [editing]
  );

  const handleSave = async () => {
    if (!editing) return;
    if (editing.title.trim().length < 2) {
      showToast("Please enter a title for this post.", "error");
      return;
    }
    if (!detected) {
      showToast("Paste a valid LinkedIn post link or embed code.", "error");
      return;
    }

    setSaving(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/linkedin-posts", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save post.");
      showToast(isNew ? "LinkedIn post added." : "LinkedIn post updated.");
      setEditing(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleSection = async () => {
    const next = !sectionVisible;
    setTogglingSection(true);
    try {
      const res = await fetch("/api/admin/linkedin-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_visible: next }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to update.");
      setSectionVisible(next);
      showToast(
        next
          ? "LinkedIn section is now visible on the website."
          : "LinkedIn section is now hidden from the website."
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setTogglingSection(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/linkedin-posts?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete post.");
      showToast("LinkedIn post removed.");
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            LinkedIn Posts
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Manage the &ldquo;LinkedIn Highlights &amp; Community Posts&rdquo;
            feed on the homepage. If no post is visible, the feed is hidden.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({ ...EMPTY_FORM, display_order: items.length + 1 })
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Add LinkedIn Post
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-soft-grey bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-heading text-base font-semibold text-navy">
            Show LinkedIn section on the website
          </p>
          <p className="font-body text-xs text-charcoal/70">
            {sectionVisible
              ? "The section is live. Turn it off to hide it completely (your posts are kept)."
              : "The section is hidden from the homepage. Turn it on to show it again."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={sectionVisible}
          aria-label="Show LinkedIn section on the website"
          onClick={toggleSection}
          disabled={togglingSection}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
            sectionVisible ? "bg-gold" : "bg-charcoal/25"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute top-1 block h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200"
            style={{ left: sectionVisible ? "calc(100% - 1.5rem)" : "0.25rem" }}
          />
        </button>
      </div>

      <div className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Post</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-grey font-body text-sm">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-sm text-charcoal/60"
                  >
                    No LinkedIn posts yet. Click &ldquo;Add LinkedIn Post&rdquo;.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const parsed = parseLinkedInPost(item.embed_url);
                  return (
                    <tr key={item.id} className="hover:bg-ivory/40">
                      <td className="px-4 py-3 text-xs text-charcoal/70">
                        {item.display_order}
                      </td>
                      <td className="max-w-[360px] px-4 py-3">
                        <p className="font-semibold text-navy">{item.title}</p>
                        {parsed && (
                          <a
                            href={parsed.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#0A66C2] hover:underline"
                          >
                            Open on LinkedIn
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            item.is_active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-charcoal/10 text-charcoal/70"
                          }`}
                        >
                          {item.is_active ? "Visible" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                id: item.id,
                                title: item.title,
                                category: item.category,
                                source: item.embed_url,
                                display_order: item.display_order,
                                is_active: item.is_active,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.title}`}
                            className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="linkedin-form-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => !saving && setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3
                id="linkedin-form-title"
                className="font-heading text-xl font-semibold text-navy"
              >
                {editing.id ? "Edit LinkedIn Post" : "Add LinkedIn Post"}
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

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="li-source" className={LABEL_CLASS}>
                  LinkedIn post link or embed code
                </label>
                <textarea
                  id="li-source"
                  rows={3}
                  value={editing.source}
                  onChange={(e) =>
                    setEditing({ ...editing, source: e.target.value })
                  }
                  placeholder='Paste the post link (…linkedin.com/posts/…) or the "Embed this post" code'
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <p
                  className={`mt-1.5 flex items-center gap-1.5 font-body text-xs ${
                    detected
                      ? "text-emerald-700"
                      : editing.source.trim()
                        ? "text-red-600"
                        : "text-charcoal/60"
                  }`}
                >
                  {detected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Post detected:{" "}
                      {detected.urn}
                    </>
                  ) : editing.source.trim() ? (
                    "No LinkedIn post found in this text yet."
                  ) : (
                    "On LinkedIn: open the post → ••• → Copy link to post (or Embed this post)."
                  )}
                </p>
              </div>

              {detected && (
                <div className="overflow-hidden rounded-lg border border-soft-grey">
                  <iframe
                    src={detected.embedUrl}
                    title="LinkedIn post preview"
                    loading="lazy"
                    className="block h-64 w-full border-0 bg-white"
                  />
                </div>
              )}

              <div>
                <label htmlFor="li-title" className={LABEL_CLASS}>
                  Title (shown above the post)
                </label>
                <input
                  id="li-title"
                  type="text"
                  maxLength={160}
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  placeholder="e.g. Reviewer Certificate from Springer Nature"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="li-category" className={LABEL_CLASS}>
                    Category
                  </label>
                  <input
                    id="li-category"
                    type="text"
                    list="li-category-options"
                    maxLength={40}
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                  <datalist id="li-category-options">
                    {CATEGORY_SUGGESTIONS.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="li-order" className={LABEL_CLASS}>
                    Display Order
                  </label>
                  <input
                    id="li-order"
                    type="number"
                    min={1}
                    max={9999}
                    value={editing.display_order}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        display_order: Number(e.target.value) || 1,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 font-body text-sm text-navy">
                <input
                  type="checkbox"
                  checked={editing.is_active}
                  onChange={(e) =>
                    setEditing({ ...editing, is_active: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#c6a052]"
                />
                Show on website
              </label>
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
                {saving ? "Saving..." : "Save Post"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete LinkedIn Post"
        message={`Remove "${deleteTarget?.title}" from the website feed?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
