"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit3, Loader2, Plus, Trash2, X } from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/ToastProvider";
import type { ImpactMetricRecord, ImpactSectionSettings } from "@/types/cms";

const INPUT_CLASS =
  "w-full rounded-button border border-soft-grey bg-white px-3 py-2.5 font-body text-sm text-navy focus:border-gold focus:outline-none";
const LABEL_CLASS =
  "mb-1.5 block font-body text-xs font-semibold uppercase tracking-wider text-navy/80";

const EMPTY_METRIC: Partial<ImpactMetricRecord> = {
  value: 0,
  suffix: "+",
  label: "",
  detail: "",
  display_order: 1,
  is_active: true,
};

type SectionForm = Pick<
  ImpactSectionSettings,
  "eyebrow" | "heading_plain" | "heading_highlight" | "show_rating" | "rating_text"
>;

const DEFAULT_SECTION: SectionForm = {
  eyebrow: "SCHOLAR TRUST & IMPACT",
  heading_plain: "Satisfied Scholars &",
  heading_highlight: "Proven Outcomes",
  show_rating: true,
  rating_text: "4.9 / 5.0 Scholar Rating",
};

export function ImpactManagerClient() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<SectionForm>(DEFAULT_SECTION);
  const [savingSection, setSavingSection] = useState(false);
  const [metrics, setMetrics] = useState<ImpactMetricRecord[]>([]);
  const [editing, setEditing] = useState<Partial<ImpactMetricRecord> | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<ImpactMetricRecord | null>(
    null
  );
  const [savingMetric, setSavingMetric] = useState(false);

  const loadMetrics = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/impact-metrics");
      const json = await res.json();
      setMetrics(json.items ?? []);
    } catch {
      showToast("Failed to load statistics.", "error");
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/impact-settings").then((r) => r.json()),
      fetch("/api/admin/impact-metrics").then((r) => r.json()),
    ])
      .then(([settingsJson, metricsJson]) => {
        if (!active) return;
        if (settingsJson.item) {
          const s = settingsJson.item as ImpactSectionSettings;
          setSection({
            eyebrow: s.eyebrow,
            heading_plain: s.heading_plain,
            heading_highlight: s.heading_highlight,
            show_rating: s.show_rating,
            rating_text: s.rating_text,
          });
        }
        setMetrics(metricsJson.items ?? []);
      })
      .catch(() => {
        if (active) showToast("Failed to load this section.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const saveSection = async () => {
    setSavingSection(true);
    try {
      const res = await fetch("/api/admin/impact-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(section),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save.");
      showToast("Section heading and rating saved.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSavingSection(false);
    }
  };

  const saveMetric = async () => {
    if (!editing) return;
    if (!editing.label || editing.label.trim().length < 2) {
      showToast("Please enter a label for this statistic.", "error");
      return;
    }
    setSavingMetric(true);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/impact-metrics", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save statistic.");
      showToast(isNew ? "Statistic added." : "Statistic updated.");
      setEditing(null);
      await loadMetrics();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSavingMetric(false);
    }
  };

  const deleteMetric = async () => {
    if (!deleteTarget) return;
    setSavingMetric(true);
    try {
      const res = await fetch(`/api/admin/impact-metrics?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete statistic.");
      showToast("Statistic removed.");
      setDeleteTarget(null);
      await loadMetrics();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSavingMetric(false);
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
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-navy">
          Scholar Impact Section
        </h2>
        <p className="font-body text-sm text-charcoal/70">
          Edit the &ldquo;Satisfied Scholars &amp; Proven Outcomes&rdquo; section
          on the homepage: its heading, rating badge and statistic cards.
        </p>
      </div>

      {/* Heading + rating */}
      <section className="rounded-card border border-soft-grey bg-white p-5 shadow-card sm:p-6">
        <h3 className="font-heading text-lg font-semibold text-navy">
          Heading &amp; Rating Badge
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="impact-eyebrow" className={LABEL_CLASS}>
              Small label above the heading
            </label>
            <input
              id="impact-eyebrow"
              type="text"
              maxLength={80}
              value={section.eyebrow}
              onChange={(e) => setSection({ ...section, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="impact-heading-plain" className={LABEL_CLASS}>
              Heading (white part)
            </label>
            <input
              id="impact-heading-plain"
              type="text"
              maxLength={120}
              value={section.heading_plain}
              onChange={(e) =>
                setSection({ ...section, heading_plain: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="impact-heading-highlight" className={LABEL_CLASS}>
              Heading (gold part)
            </label>
            <input
              id="impact-heading-highlight"
              type="text"
              maxLength={120}
              value={section.heading_highlight}
              onChange={(e) =>
                setSection({ ...section, heading_highlight: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="flex items-center gap-2.5 font-body text-sm text-navy">
              <input
                type="checkbox"
                checked={section.show_rating}
                onChange={(e) =>
                  setSection({ ...section, show_rating: e.target.checked })
                }
                className="h-4 w-4 accent-[#c6a052]"
              />
              Show the star rating badge
            </label>
          </div>
          {section.show_rating && (
            <div className="sm:col-span-2">
              <label htmlFor="impact-rating" className={LABEL_CLASS}>
                Rating badge text
              </label>
              <input
                id="impact-rating"
                type="text"
                maxLength={80}
                value={section.rating_text}
                onChange={(e) =>
                  setSection({ ...section, rating_text: e.target.value })
                }
                placeholder="e.g. 4.9 / 5.0 Scholar Rating"
                className={INPUT_CLASS}
              />
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={saveSection}
            disabled={savingSection}
            className="inline-flex items-center gap-2 rounded-button bg-gold px-6 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingSection && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {savingSection ? "Saving..." : "Save Heading & Rating"}
          </button>
        </div>
      </section>

      {/* Statistic cards */}
      <section>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-heading text-lg font-semibold text-navy">
              Statistic Cards
            </h3>
            <p className="font-body text-xs text-charcoal/70">
              If every card is hidden or deleted, the whole section is hidden
              from the website.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditing({ ...EMPTY_METRIC, display_order: metrics.length + 1 })
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-button bg-gold px-4 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light sm:w-auto"
          >
            <Plus className="h-4 w-4" /> Add Statistic
          </button>
        </div>

        {metrics.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-gold/50 bg-white px-6 py-10 text-center font-body text-sm text-charcoal/70 shadow-card">
            No statistics yet. Click &ldquo;Add Statistic&rdquo; to create one.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((m) => (
              <div
                key={m.id}
                className="flex flex-col rounded-card border border-soft-grey bg-white p-5 shadow-card"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 font-body text-[10px] font-semibold uppercase ${
                      m.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-charcoal/10 text-charcoal/70"
                    }`}
                  >
                    {m.is_active ? "Visible" : "Hidden"}
                  </span>
                  <span className="font-body text-[11px] text-charcoal/60">
                    Order {m.display_order}
                  </span>
                </div>
                <p className="mt-3 font-heading text-3xl font-bold text-gold">
                  {m.value}
                  {m.suffix}
                </p>
                <h4 className="mt-1 font-heading text-base font-semibold leading-snug text-navy">
                  {m.label}
                </h4>
                {m.detail && (
                  <p className="mt-1.5 line-clamp-3 font-body text-xs leading-relaxed text-charcoal/75">
                    {m.detail}
                  </p>
                )}
                <div className="mt-auto flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditing(m)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-button border border-navy/20 px-3 py-1.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    aria-label={`Delete ${m.label}`}
                    className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="impact-metric-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => !savingMetric && setEditing(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <h3
                id="impact-metric-title"
                className="font-heading text-xl font-semibold text-navy"
              >
                {editing.id ? "Edit Statistic" : "Add Statistic"}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="metric-value" className={LABEL_CLASS}>
                    Number
                  </label>
                  <input
                    id="metric-value"
                    type="number"
                    min={0}
                    value={editing.value ?? 0}
                    onChange={(e) =>
                      setEditing({ ...editing, value: Number(e.target.value) })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="metric-suffix" className={LABEL_CLASS}>
                    Suffix
                  </label>
                  <input
                    id="metric-suffix"
                    type="text"
                    maxLength={8}
                    value={editing.suffix ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, suffix: e.target.value })
                    }
                    placeholder="+ or % or K+"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="metric-label" className={LABEL_CLASS}>
                  Label
                </label>
                <input
                  id="metric-label"
                  type="text"
                  maxLength={120}
                  value={editing.label ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, label: e.target.value })
                  }
                  placeholder="e.g. Satisfied Scholars & Researchers"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="metric-detail" className={LABEL_CLASS}>
                  Short description
                </label>
                <textarea
                  id="metric-detail"
                  rows={3}
                  maxLength={300}
                  value={editing.detail ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, detail: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="metric-order" className={LABEL_CLASS}>
                    Display Order
                  </label>
                  <input
                    id="metric-order"
                    type="number"
                    min={1}
                    max={9999}
                    value={editing.display_order ?? 1}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        display_order: Number(e.target.value) || 1,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <label className="flex items-end gap-2.5 pb-2.5 font-body text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={editing.is_active !== false}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#c6a052]"
                  />
                  Show on website
                </label>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                disabled={savingMetric}
                className="rounded-button border border-soft-grey px-5 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveMetric}
                disabled={savingMetric}
                className="inline-flex items-center justify-center gap-2 rounded-button bg-gold px-6 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingMetric && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {savingMetric ? "Saving..." : "Save Statistic"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Statistic"
        message={`Permanently delete "${deleteTarget?.label}"?`}
        confirmLabel="Delete"
        loading={savingMetric}
        onConfirm={deleteMetric}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
