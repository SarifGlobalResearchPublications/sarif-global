"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import type { ActivityLogRecord } from "@/types/cms";

export function LogsManagerClient() {
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [entity, setEntity] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        entity,
        search,
      });
      const res = await fetch(`/api/admin/logs?${params.toString()}`);
      const json = await res.json();
      setLogs(json.items ?? []);
      setTotal(json.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, [page, entity, search]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-navy">
          Admin Activity Logs
        </h2>
        <p className="font-body text-sm text-charcoal/70">
          Security audit trail of logins, content updates, lead changes, and
          role modifications.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search summary, admin email, or action..."
            className="w-full rounded-button border border-soft-grey bg-white py-2 pl-9 pr-4 font-body text-sm text-navy"
          />
        </div>
        <select
          value={entity}
          onChange={(e) => {
            setPage(1);
            setEntity(e.target.value);
          }}
          className="rounded-button border border-soft-grey bg-white px-3.5 py-2 font-body text-sm text-navy"
        >
          <option value="all">All Entities</option>
          <option value="auth">Authentication</option>
          <option value="hero_sections">Hero Section</option>
          <option value="website_content">Website Content</option>
          <option value="services">Services</option>
          <option value="academic_activities">Academic Activities</option>
          <option value="team_members">Team Members</option>
          <option value="community_applications">Applications</option>
          <option value="contact_enquiries">Enquiries</option>
          <option value="media_assets">Media Library</option>
          <option value="website_settings">Website Settings</option>
          <option value="admin_profiles">Admin Users</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-card border border-soft-grey bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left">
            <thead className="border-b border-soft-grey bg-ivory/70 font-body text-xs font-semibold uppercase tracking-wider text-navy/80">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-grey font-body text-xs">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-gold" />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-sm text-charcoal/60"
                  >
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-charcoal/70">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-navy">
                      {log.admin_email || "System"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-pill bg-ivory px-2 py-0.5 font-semibold uppercase text-navy">
                        {log.action_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-charcoal/85">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-soft-grey px-4 py-3 font-body text-xs text-charcoal/75">
          <span>
            Page {page} of {totalPages} ({total} events)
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
    </div>
  );
}
