"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/ToastProvider";
import type {
  ApplicationStatus,
  CommunityApplicationRecord,
} from "@/types/cms";

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: "new", label: "New" },
  { value: "under_review", label: "Under Review" },
  { value: "contacted", label: "Contacted" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "converted", label: "Converted" },
];

export function ApplicationsManagerClient() {
  const { showToast } = useToast();
  const [items, setItems] = useState<CommunityApplicationRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<CommunityApplicationRecord | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] =
    useState<CommunityApplicationRecord | null>(null);
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>("new");
  const [saving, setSaving] = useState(false);

  const loadList = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "12",
        status,
        search,
      });
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const res = await fetch(`/api/admin/applications?${params.toString()}`);
      const json = await res.json();
      setItems(json.items ?? []);
      setTotal(json.total ?? 0);
    } catch {
      showToast("Failed to load applications.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, status, search, fromDate, toDate, showToast]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      pageSize: "12",
      status,
      search,
    });
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);

    fetch(`/api/admin/applications?${params.toString()}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setItems(json.items ?? []);
        setTotal(json.total ?? 0);
      })
      .catch(() => {
        if (active) showToast("Failed to load applications.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, status, search, fromDate, toDate, showToast]);

  const openDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/applications?id=${id}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setSelected(json.item);
      setNextStatus(json.item.status);
    } catch {
      showToast("Could not load application details.", "error");
    }
  };

  const handleUpdateLead = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: nextStatus,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      showToast("Application updated.");
      await openDetail(selected.id);
      await loadList();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/applications?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Delete failed.");
      showToast("Application deleted.");
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      await loadList();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const exportCsvUrl = () => {
    const params = new URLSearchParams({
      format: "csv",
      status,
      search,
    });
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    return `/api/admin/applications?${params.toString()}`;
  };

  const totalPages = Math.max(1, Math.ceil(total / 12));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-navy">
            Community Applications
          </h2>
          <p className="font-body text-sm text-charcoal/70">
            Review Join SARIF membership applications, update statuses, and
            record notes.
          </p>
        </div>
        <a
          href={exportCsvUrl()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-button border border-navy bg-white px-4 py-2 font-body text-xs font-semibold text-navy hover:bg-navy hover:text-white sm:w-auto"
        >
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-card border border-soft-grey bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search name, email, phone, institution..."
            className="w-full rounded-button border border-soft-grey bg-ivory/40 py-2 pl-9 pr-3 font-body text-sm text-navy"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 font-body text-sm text-navy"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => {
            setPage(1);
            setFromDate(e.target.value);
          }}
          aria-label="From date"
          className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 font-body text-sm text-navy"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => {
            setPage(1);
            setToDate(e.target.value);
          }}
          aria-label="To date"
          className="rounded-button border border-soft-grey bg-ivory/40 px-3 py-2 font-body text-sm text-navy"
        />
      </div>

      {/* Responsive Table */}
      <div className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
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
                    No community applications match your filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-ivory/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy">{item.full_name}</p>
                      <p className="text-xs text-charcoal/65">
                        {item.organization || "Independent"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="text-navy">{item.email}</p>
                      <p className="text-charcoal/70">{item.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-navy">
                      {item.membership_category}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-pill bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-navy-dark">
                        {item.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-charcoal/70">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(item.id)}
                          className="inline-flex items-center gap-1 rounded-button border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-navy hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete application from ${item.full_name}`}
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

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-soft-grey px-4 py-3 font-body text-xs text-charcoal/75">
          <span>
            Showing page {page} of {totalPages} ({total} total)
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

      {/* Application Detail & Notes Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] !mt-0 flex h-screen w-screen items-center justify-center p-4"
        >
          <div
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-soft-grey bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-soft-grey pb-3">
              <div>
                <h3 className="font-heading text-xl font-semibold text-navy">
                  {selected.full_name}
                </h3>
                <p className="font-body text-xs text-gold">
                  {selected.membership_category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-charcoal/60 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg bg-ivory/60 p-4 font-body text-sm sm:grid-cols-2">
              <div className="break-all">
                <span className="font-semibold text-navy">Email:</span>{" "}
                {selected.email}
              </div>
              <div>
                <span className="font-semibold text-navy">Phone:</span>{" "}
                {selected.phone || "N/A"}
              </div>
              <div>
                <span className="font-semibold text-navy">Institution:</span>{" "}
                {selected.organization || "N/A"}
              </div>
              <div>
                <span className="font-semibold text-navy">Category:</span>{" "}
                {selected.membership_category || "N/A"}
              </div>
              <div className="sm:col-span-2">
                <span className="font-semibold text-navy">Message / Note:</span>{" "}
                {selected.message || "No additional note provided."}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="application-status-select"
                className="mb-1.5 block font-body text-xs font-semibold uppercase text-navy/80"
              >
                Update Status
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <select
                  id="application-status-select"
                  value={nextStatus}
                  onChange={(e) =>
                    setNextStatus(e.target.value as ApplicationStatus)
                  }
                  className="w-full flex-1 rounded-button border border-soft-grey bg-white px-3 py-2.5 text-sm text-navy focus:border-gold focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleUpdateLead}
                  disabled={saving}
                  className="w-full shrink-0 rounded-button bg-gold px-5 py-2.5 font-body text-xs font-semibold text-navy-dark shadow-gold transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {saving ? "Saving..." : "Save Status"}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  disabled={saving}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-button border border-red-200 px-4 py-2.5 font-body text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete application from "${deleteTarget?.full_name}"?`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
