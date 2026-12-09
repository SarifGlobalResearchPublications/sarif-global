"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RotateCcw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/ToastProvider";
import type { ReviewStatus, ScholarReviewRecord } from "@/types/cms";

const PAGE_SIZE = 12;

type FilterValue = ReviewStatus | "all";
type Counts = Record<FilterValue, number>;

const STATUS_FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

const STATUS_STYLES: Record<ReviewStatus, string> = {
  pending: "bg-gold/20 text-navy",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
};

const EMPTY_COUNTS: Counts = { pending: 0, approved: 0, rejected: 0, all: 0 };

function StatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 font-body text-[11px] font-semibold uppercase ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: rating }).map((_, i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5 fill-gold text-gold"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ReviewsManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ScholarReviewRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<FilterValue>("pending");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<ScholarReviewRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScholarReviewRecord | null>(
    null
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
      status,
    });

    fetch(`/api/admin/reviews?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setItems(json.items ?? []);
        setTotal(json.total ?? 0);
        if (json.counts) setCounts(json.counts);
      })
      .catch(() => {
        if (active) showToast("Failed to load reviews.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, status, reloadKey, showToast]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const setReviewStatus = async (
    item: ScholarReviewRecord,
    next: ReviewStatus
  ) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, status: next }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Update failed.");
      showToast(
        next === "approved"
          ? "Review approved and now visible on the website."
          : next === "rejected"
            ? "Review rejected."
            : "Review moved back to pending."
      );
      setSelected((cur) =>
        cur && cur.id === item.id ? { ...cur, status: next } : cur
      );
      reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/reviews?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed.");
      showToast("Review deleted.");
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-navy">
          Scholar Reviews
        </h2>
        <p className="font-body text-sm text-charcoal/70">
          Reviews submitted from the website stay hidden until you approve them.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => {
              setLoading(true);
              setPage(1);
              setStatus(f.value);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-body text-xs font-semibold transition-colors ${
              status === f.value
                ? "bg-navy text-gold-light"
                : "border border-soft-grey bg-white text-navy hover:border-gold"
            }`}
          >
            {f.label}
            <span
              className={`rounded-full px-1.5 py-px text-[10px] ${
                status === f.value ? "bg-white/15" : "bg-navy/10"
              }`}
            >
              {counts[f.value]}
            </span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Reviewer</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-grey font-body text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-gold" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-sm text-charcoal/60"
                  >
                    No reviews found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-ivory/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">{item.name}</p>
                      <p className="text-xs text-charcoal/70">
                        {item.role} &bull; {item.discipline}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Stars rating={item.rating} />
                    </td>
                    <td className="max-w-[320px] px-4 py-3">
                      <p className="line-clamp-2 text-xs leading-relaxed text-charcoal/85">
                        {item.quote}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-charcoal/70">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete review by ${item.name}`}
                          className="rounded-button border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-soft-grey px-4 py-3 font-body text-xs text-charcoal/75">
          <span>
            Page {page} of {totalPages} ({total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-button border border-soft-grey px-2.5 py-1 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-button border border-soft-grey px-2.5 py-1 disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Full review modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-detail-title"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-start justify-between gap-4 border-b border-soft-grey pb-3">
              <div>
                <h3
                  id="review-detail-title"
                  className="font-heading text-xl font-semibold text-navy"
                >
                  {selected.name}
                </h3>
                <p className="font-body text-xs text-gold">
                  {selected.role} &bull; {selected.discipline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close review details"
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 rounded-lg bg-ivory/60 p-4 font-body sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/70">
                  Status
                </dt>
                <dd className="mt-1.5">
                  <StatusBadge status={selected.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/70">
                  Rating
                </dt>
                <dd className="mt-2">
                  <Stars rating={selected.rating} />
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/70">
                  Submitted
                </dt>
                <dd className="mt-1.5 text-sm text-navy">
                  {new Date(selected.created_at).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <p className="mb-1.5 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
                Review
              </p>
              <p className="whitespace-pre-line break-words rounded-lg border border-soft-grey bg-white p-4 font-body text-sm leading-relaxed text-charcoal/90">
                {selected.quote}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
              {selected.status !== "approved" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setReviewStatus(selected, "approved")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-button bg-gold px-5 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
              )}
              {selected.status !== "rejected" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setReviewStatus(selected, "rejected")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-button border border-navy/20 px-5 py-2.5 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X className="h-3.5 w-3.5" /> Reject
                </button>
              )}
              {selected.status !== "pending" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setReviewStatus(selected, "pending")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-button border border-soft-grey px-5 py-2.5 font-body text-xs font-semibold text-navy hover:border-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Move to Pending
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center justify-center gap-1.5 rounded-button border border-red-200 px-5 py-2.5 font-body text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message={`Permanently delete the review by "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
